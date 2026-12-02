/**
 * Cliente de base de datos compatible con Vercel.
 *
 * Local: archivo SQLite (file:...)
 * Producción: Turso / LibSQL (TURSO_DATABASE_URL + TURSO_AUTH_TOKEN)
 *
 * better-sqlite3 no sirve en Vercel (módulo nativo + FS efímero).
 */

const path = require("path");
const { createClient } = require("@libsql/client");
const { PRODUCTOS_INICIALES } = require("./semilla");

let cliente = null;
let esquemaListo = false;

function crearCliente() {
  const urlRemota = process.env.TURSO_DATABASE_URL;
  const token = process.env.TURSO_AUTH_TOKEN;

  if (urlRemota) {
    return createClient({
      url: urlRemota,
      authToken: token
    });
  }

  // Desarrollo local: base de datos en archivo.
  const rutaLocal = path.join(__dirname, "osteriafiore.db");
  return createClient({
    url: "file:" + rutaLocal.replace(/\\/g, "/")
  });
}

function obtenerCliente() {
  if (!cliente) {
    cliente = crearCliente();
  }
  return cliente;
}

async function asegurarEsquema() {
  if (esquemaListo) {
    return obtenerCliente();
  }

  const db = obtenerCliente();

  await db.executeMultiple(`
    CREATE TABLE IF NOT EXISTS productos (
      id INTEGER PRIMARY KEY,
      nombre TEXT NOT NULL,
      categoria TEXT NOT NULL,
      descripcion TEXT NOT NULL,
      precio INTEGER NOT NULL,
      imagen TEXT NOT NULL,
      destacado INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS pedidos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      numero_pedido TEXT NOT NULL UNIQUE,
      nombre_cliente TEXT NOT NULL,
      telefono TEXT NOT NULL,
      modalidad TEXT NOT NULL,
      direccion TEXT,
      sector TEXT,
      total INTEGER NOT NULL,
      estado TEXT NOT NULL,
      creado_en TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS detalle_pedido (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      pedido_id INTEGER NOT NULL,
      producto_id INTEGER NOT NULL,
      nombre_producto TEXT NOT NULL,
      precio_unitario INTEGER NOT NULL,
      cantidad INTEGER NOT NULL,
      subtotal INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS pagos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      pedido_id INTEGER NOT NULL,
      metodo TEXT NOT NULL,
      estado TEXT NOT NULL,
      monto INTEGER NOT NULL,
      ultimos_digitos TEXT,
      referencia TEXT NOT NULL,
      mensaje TEXT NOT NULL,
      creado_en TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS mensajes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nombre TEXT NOT NULL,
      correo TEXT NOT NULL,
      mensaje TEXT NOT NULL,
      creado_en TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS reservas (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nombre TEXT NOT NULL,
      telefono TEXT NOT NULL,
      fecha TEXT NOT NULL,
      hora TEXT NOT NULL,
      personas INTEGER NOT NULL,
      estado TEXT NOT NULL,
      creado_en TEXT NOT NULL
    );
  `);

  const conteo = await db.execute("SELECT COUNT(*) AS total FROM productos");
  const total = Number(conteo.rows[0].total || 0);

  if (total === 0) {
    for (let i = 0; i < PRODUCTOS_INICIALES.length; i++) {
      const p = PRODUCTOS_INICIALES[i];
      await db.execute({
        sql: `INSERT INTO productos (id, nombre, categoria, descripcion, precio, imagen, destacado)
              VALUES (?, ?, ?, ?, ?, ?, ?)`,
        args: p
      });
    }
    console.log("Carta inicial cargada (" + PRODUCTOS_INICIALES.length + " productos).");
  }

  esquemaListo = true;
  return db;
}

module.exports = {
  obtenerCliente,
  asegurarEsquema
};
