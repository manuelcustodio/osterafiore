/**
 * Servidor Express de Osteria Fiore.
 * Local: npm start → http://localhost:3000
 * Vercel: se exporta la app (api/index.js)
 */

const path = require("path");
const express = require("express");
const { asegurarEsquema } = require("./db/cliente");

const PUERTO = process.env.PORT || 3000;
const app = express();

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

/**
 * Middleware: asegura tablas y semilla antes de atender la API.
 */
app.use("/api", async function (solicitud, respuesta, siguiente) {
  try {
    await asegurarEsquema();
    siguiente();
  } catch (error) {
    console.error("Error de base de datos:", error);
    respuesta.status(500).json({
      error: "No se pudo conectar con la base de datos. Revisa TURSO_DATABASE_URL en Vercel."
    });
  }
});

function simularPago(datosPago, monto) {
  const numeroLimpio = String(datosPago.numeroTarjeta || "").replace(/\s+/g, "");
  const ultimosDigitos = numeroLimpio.slice(-4);

  if (numeroLimpio.length < 13 || numeroLimpio.length > 19) {
    return {
      aprobado: false,
      estado: "rechazado",
      mensaje: "El número de tarjeta no es válido.",
      ultimosDigitos: ultimosDigitos || null,
      referencia: null
    };
  }

  if (!datosPago.nombreTarjeta || !datosPago.vencimiento || !datosPago.cvv) {
    return {
      aprobado: false,
      estado: "rechazado",
      mensaje: "Completa los datos de la tarjeta.",
      ultimosDigitos: ultimosDigitos || null,
      referencia: null
    };
  }

  if (ultimosDigitos === "0000") {
    return {
      aprobado: false,
      estado: "rechazado",
      mensaje: "Tu banco rechazó el pago. Prueba con otra tarjeta.",
      ultimosDigitos: ultimosDigitos,
      referencia: null
    };
  }

  return {
    aprobado: true,
    estado: "aprobado",
    mensaje: "Pago aprobado. Monto: RD$" + monto,
    ultimosDigitos: ultimosDigitos,
    referencia: "PAY-" + Date.now().toString(36).toUpperCase()
  };
}

app.get("/api/productos", async function (solicitud, respuesta) {
  try {
    const db = await asegurarEsquema();
    const resultado = await db.execute(`
      SELECT id, nombre, categoria, descripcion, precio, imagen, destacado
      FROM productos
      ORDER BY id
    `);

    const productos = resultado.rows.map(function (fila) {
      return {
        id: Number(fila.id),
        nombre: fila.nombre,
        categoria: fila.categoria,
        descripcion: fila.descripcion,
        precio: Number(fila.precio),
        imagen: fila.imagen,
        destacado: Number(fila.destacado) === 1
      };
    });

    respuesta.json(productos);
  } catch (error) {
    console.error(error);
    respuesta.status(500).json({ error: "No se pudo cargar el menú." });
  }
});

app.post("/api/pedidos", async function (solicitud, respuesta) {
  try {
    const db = await asegurarEsquema();
    const cuerpo = solicitud.body || {};
    const items = Array.isArray(cuerpo.items) ? cuerpo.items : [];
    const cliente = cuerpo.cliente || {};
    const pago = cuerpo.pago || {};

    if (items.length === 0) {
      return respuesta.status(400).json({ error: "El carrito está vacío." });
    }
    if (!cliente.nombre || !cliente.telefono) {
      return respuesta.status(400).json({ error: "Nombre y teléfono son obligatorios." });
    }
    if (cliente.modalidad !== "recoger" && cliente.modalidad !== "domicilio") {
      return respuesta.status(400).json({ error: "Selecciona una modalidad válida." });
    }
    if (cliente.modalidad === "domicilio" && (!cliente.direccion || !cliente.sector)) {
      return respuesta.status(400).json({ error: "Para domicilio indica dirección y sector." });
    }

    const lineas = [];
    let total = 0;

    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      const resultado = await db.execute({
        sql: "SELECT id, nombre, precio FROM productos WHERE id = ?",
        args: [Number(item.id)]
      });
      const producto = resultado.rows[0];
      const cantidad = Number(item.cantidad);

      if (!producto || !cantidad || cantidad < 1) {
        return respuesta.status(400).json({ error: "Hay un producto inválido en el carrito." });
      }

      const precio = Number(producto.precio);
      const subtotal = precio * cantidad;
      total += subtotal;
      lineas.push({
        productoId: Number(producto.id),
        nombre: producto.nombre,
        precio: precio,
        cantidad: cantidad,
        subtotal: subtotal
      });
    }

    const resultadoPago = simularPago(pago, total);
    if (!resultadoPago.aprobado) {
      return respuesta.status(402).json({
        error: resultadoPago.mensaje,
        estadoPago: resultadoPago.estado
      });
    }

    const numeroPedido = String(1000 + Math.floor(Math.random() * 9000));
    const ahora = new Date().toISOString();

    const insertPedido = await db.execute({
      sql: `INSERT INTO pedidos (
        numero_pedido, nombre_cliente, telefono, modalidad, direccion, sector, total, estado, creado_en
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      args: [
        numeroPedido,
        cliente.nombre.trim(),
        cliente.telefono.trim(),
        cliente.modalidad,
        cliente.modalidad === "domicilio" ? cliente.direccion.trim() : null,
        cliente.modalidad === "domicilio" ? cliente.sector.trim() : null,
        total,
        "pagado",
        ahora
      ]
    });

    const pedidoId = Number(insertPedido.lastInsertRowid);

    for (let i = 0; i < lineas.length; i++) {
      const linea = lineas[i];
      await db.execute({
        sql: `INSERT INTO detalle_pedido (
          pedido_id, producto_id, nombre_producto, precio_unitario, cantidad, subtotal
        ) VALUES (?, ?, ?, ?, ?, ?)`,
        args: [pedidoId, linea.productoId, linea.nombre, linea.precio, linea.cantidad, linea.subtotal]
      });
    }

    await db.execute({
      sql: `INSERT INTO pagos (
        pedido_id, metodo, estado, monto, ultimos_digitos, referencia, mensaje, creado_en
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      args: [
        pedidoId,
        "tarjeta_demo",
        resultadoPago.estado,
        total,
        resultadoPago.ultimosDigitos,
        resultadoPago.referencia,
        resultadoPago.mensaje,
        ahora
      ]
    });

    respuesta.status(201).json({
      ok: true,
      mensaje: "Pedido confirmado y pago aprobado.",
      pedido: {
        id: pedidoId,
        numeroPedido: numeroPedido,
        nombre: cliente.nombre.trim(),
        modalidad: cliente.modalidad,
        total: total,
        productos: lineas,
        pago: {
          estado: resultadoPago.estado,
          referencia: resultadoPago.referencia,
          ultimosDigitos: resultadoPago.ultimosDigitos
        }
      }
    });
  } catch (error) {
    console.error(error);
    respuesta.status(500).json({ error: "No se pudo guardar el pedido." });
  }
});

app.get("/api/pedidos", async function (solicitud, respuesta) {
  try {
    const db = await asegurarEsquema();
    const resultado = await db.execute(`
      SELECT
        p.id,
        p.numero_pedido AS numeroPedido,
        p.nombre_cliente AS nombre,
        p.telefono,
        p.modalidad,
        p.direccion,
        p.sector,
        p.total,
        p.estado,
        p.creado_en AS creadoEn,
        pag.estado AS estadoPago,
        pag.referencia AS referenciaPago,
        pag.ultimos_digitos AS ultimosDigitos
      FROM pedidos p
      LEFT JOIN pagos pag ON pag.pedido_id = p.id
      ORDER BY p.id DESC
      LIMIT 50
    `);
    respuesta.json(resultado.rows);
  } catch (error) {
    console.error(error);
    respuesta.status(500).json({ error: "No se pudieron listar los pedidos." });
  }
});

app.get("/api/pedidos/:numero", async function (solicitud, respuesta) {
  try {
    const db = await asegurarEsquema();
    const pedidoRes = await db.execute({
      sql: `SELECT
        id,
        numero_pedido AS numeroPedido,
        nombre_cliente AS nombre,
        telefono,
        modalidad,
        direccion,
        sector,
        total,
        estado,
        creado_en AS creadoEn
      FROM pedidos
      WHERE numero_pedido = ?`,
      args: [solicitud.params.numero]
    });

    const pedido = pedidoRes.rows[0];
    if (!pedido) {
      return respuesta.status(404).json({ error: "Pedido no encontrado." });
    }

    const detalle = await db.execute({
      sql: `SELECT nombre_producto AS nombre, precio_unitario AS precio, cantidad, subtotal
            FROM detalle_pedido WHERE pedido_id = ?`,
      args: [pedido.id]
    });

    const pagoRes = await db.execute({
      sql: `SELECT estado, monto, ultimos_digitos AS ultimosDigitos, referencia, mensaje
            FROM pagos WHERE pedido_id = ?`,
      args: [pedido.id]
    });

    respuesta.json({
      pedido: pedido,
      productos: detalle.rows,
      pago: pagoRes.rows[0] || null
    });
  } catch (error) {
    console.error(error);
    respuesta.status(500).json({ error: "No se pudo consultar el pedido." });
  }
});

app.post("/api/reservas", async function (solicitud, respuesta) {
  try {
    const db = await asegurarEsquema();
    const cuerpo = solicitud.body || {};
    const nombre = String(cuerpo.nombre || "").trim();
    const telefono = String(cuerpo.telefono || "").trim();
    const fecha = String(cuerpo.fecha || "").trim();
    const hora = String(cuerpo.hora || "").trim();
    const personas = Number(cuerpo.personas) || 0;

    if (!nombre || !telefono || !fecha || !hora || personas < 1) {
      return respuesta.status(400).json({ error: "Complete los datos de la reserva." });
    }

    await db.execute({
      sql: `INSERT INTO reservas (nombre, telefono, fecha, hora, personas, estado, creado_en)
            VALUES (?, ?, ?, ?, ?, ?, ?)`,
      args: [nombre, telefono, fecha, hora, personas, "solicitada", new Date().toISOString()]
    });

    respuesta.status(201).json({ ok: true, mensaje: "Reserva registrada." });
  } catch (error) {
    console.error(error);
    respuesta.status(500).json({ error: "No se pudo registrar la reserva." });
  }
});

app.post("/api/contacto", async function (solicitud, respuesta) {
  try {
    const db = await asegurarEsquema();
    const { nombre, correo, mensaje } = solicitud.body || {};

    if (!nombre || !correo || !mensaje) {
      return respuesta.status(400).json({ error: "Completa nombre, correo y mensaje." });
    }
    if (String(correo).indexOf("@") === -1) {
      return respuesta.status(400).json({ error: "Escribe un correo válido." });
    }

    await db.execute({
      sql: `INSERT INTO mensajes (nombre, correo, mensaje, creado_en) VALUES (?, ?, ?, ?)`,
      args: [nombre.trim(), correo.trim(), mensaje.trim(), new Date().toISOString()]
    });

    respuesta.status(201).json({ ok: true, mensaje: "Mensaje recibido." });
  } catch (error) {
    console.error(error);
    respuesta.status(500).json({ error: "No se pudo guardar el mensaje." });
  }
});

// Fallback SPA/static: index.html para rutas desconocidas (solo páginas).
app.get("*", function (solicitud, respuesta) {
  if (solicitud.path.indexOf("/api") === 0) {
    return respuesta.status(404).json({ error: "Ruta no encontrada." });
  }
  respuesta.sendFile(path.join(__dirname, "public", "index.html"));
});

// Exportamos la app para Vercel. En local, escuchamos el puerto.
module.exports = app;

if (!process.env.VERCEL) {
  app.listen(PUERTO, function () {
    console.log("Osteria Fiore corriendo en http://localhost:" + PUERTO);
    console.log("BD: " + (process.env.TURSO_DATABASE_URL || "archivo local db/osteriafiore.db"));
    console.log("Tarjeta demo OK: ....4242 | Rechazo: ....0000");
  });
}
