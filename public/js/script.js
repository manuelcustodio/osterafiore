/**
 * Interfaz premium de Osteria Fiore.
 * Menú, pedido, reservas, animaciones de entrada y header al scroll.
 */

let productos = [];
let carrito = JSON.parse(localStorage.getItem("carritoOsteria")) || [];
let categoriaActual = "Todos";
let textoBusqueda = "";
let enviandoPedido = false;

function formatearPrecio(valor) {
  return "RD$" + Number(valor).toLocaleString("es-DO");
}

function guardarCarrito() {
  localStorage.setItem("carritoOsteria", JSON.stringify(carrito));
}

function buscarProducto(id) {
  for (let i = 0; i < productos.length; i++) {
    if (productos[i].id === id) {
      return productos[i];
    }
  }
  return null;
}

function crearTarjeta(producto) {
  return (
    '<article class="tarjeta-menu">' +
      '<div class="media"><img src="' + producto.imagen + '" alt="' + producto.nombre + '"></div>' +
      '<div class="cuerpo">' +
        "<h3>" + producto.nombre + "</h3>" +
        "<p>" + producto.descripcion + "</p>" +
        '<p class="precio">' + formatearPrecio(producto.precio) + "</p>" +
        '<div class="acciones-tarjeta">' +
          '<button class="boton boton-fantasma" type="button" data-detalle="' + producto.id + '">Detalle</button>' +
          '<button class="boton boton-primario" type="button" data-agregar="' + producto.id + '">Agregar</button>' +
        "</div>" +
      "</div>" +
    "</article>"
  );
}

function mostrarProductos(lista) {
  const contenedor = document.getElementById("lista-productos");
  if (lista.length === 0) {
    contenedor.innerHTML = '<p class="vacio">No encontramos ese plato en la carta.</p>';
    return;
  }
  let html = "";
  for (let i = 0; i < lista.length; i++) {
    html += crearTarjeta(lista[i]);
  }
  contenedor.innerHTML = html;
}

function mostrarDestacados() {
  const contenedor = document.getElementById("lista-destacados");
  let html = "";
  for (let i = 0; i < productos.length; i++) {
    if (productos[i].destacado) {
      html += crearTarjeta(productos[i]);
    }
  }
  contenedor.innerHTML = html;
}

function filtrarProductos(categoria) {
  categoriaActual = categoria;
  const botones = document.querySelectorAll(".boton-filtro");
  for (let i = 0; i < botones.length; i++) {
    botones[i].classList.toggle("activo", botones[i].getAttribute("data-categoria") === categoria);
  }
  aplicarFiltros();
}

function buscarProductos(texto) {
  textoBusqueda = texto.trim().toLowerCase();
  aplicarFiltros();
}

function aplicarFiltros() {
  const filtrados = [];
  for (let i = 0; i < productos.length; i++) {
    const producto = productos[i];
    const coincideCategoria = categoriaActual === "Todos" || producto.categoria === categoriaActual;
    const coincideBusqueda =
      textoBusqueda === "" ||
      producto.nombre.toLowerCase().indexOf(textoBusqueda) !== -1 ||
      producto.descripcion.toLowerCase().indexOf(textoBusqueda) !== -1;
    if (coincideCategoria && coincideBusqueda) {
      filtrados.push(producto);
    }
  }
  mostrarProductos(filtrados);
}

function agregarAlCarrito(id) {
  const producto = buscarProducto(id);
  if (!producto) return;

  let encontrado = null;
  for (let i = 0; i < carrito.length; i++) {
    if (carrito[i].id === id) encontrado = carrito[i];
  }

  if (encontrado) {
    encontrado.cantidad += 1;
  } else {
    carrito.push({
      id: producto.id,
      nombre: producto.nombre,
      precio: producto.precio,
      cantidad: 1
    });
  }

  actualizarCarrito();
  abrirCarrito();
}

function cambiarCantidad(id, cambio) {
  for (let i = 0; i < carrito.length; i++) {
    if (carrito[i].id === id) {
      carrito[i].cantidad += cambio;
      if (carrito[i].cantidad <= 0) carrito.splice(i, 1);
      break;
    }
  }
  actualizarCarrito();
}

function eliminarDelCarrito(id) {
  const nuevo = [];
  for (let i = 0; i < carrito.length; i++) {
    if (carrito[i].id !== id) nuevo.push(carrito[i]);
  }
  carrito = nuevo;
  actualizarCarrito();
}

function vaciarCarrito() {
  carrito = [];
  actualizarCarrito();
}

function calcularTotal() {
  let total = 0;
  for (let i = 0; i < carrito.length; i++) {
    total += carrito[i].precio * carrito[i].cantidad;
  }
  return total;
}

function actualizarCarrito() {
  const lista = document.getElementById("lista-carrito");
  const total = document.getElementById("total-carrito");
  const contador = document.getElementById("contador-carrito");
  let html = "";
  let unidades = 0;

  guardarCarrito();

  if (carrito.length === 0) {
    lista.innerHTML = '<p class="vacio">Su pedido está vacío.</p>';
    total.textContent = formatearPrecio(0);
    contador.textContent = "0";
    return;
  }

  for (let i = 0; i < carrito.length; i++) {
    const item = carrito[i];
    const subtotal = item.precio * item.cantidad;
    unidades += item.cantidad;
    html +=
      '<div class="item-carrito">' +
        "<div><strong>" + item.nombre + "</strong>" +
        "<p>" + formatearPrecio(item.precio) + "</p>" +
        "<p>" + formatearPrecio(subtotal) + "</p></div>" +
        '<div><div class="controles-cantidad">' +
          '<button class="boton-cantidad" type="button" data-menos="' + item.id + '">−</button>' +
          "<span>" + item.cantidad + "</span>" +
          '<button class="boton-cantidad" type="button" data-mas="' + item.id + '">+</button>' +
        "</div>" +
        '<button class="boton-eliminar" type="button" data-eliminar="' + item.id + '">Quitar</button></div>' +
      "</div>";
  }

  lista.innerHTML = html;
  total.textContent = formatearPrecio(calcularTotal());
  contador.textContent = String(unidades);
}

function mostrarMensaje(id, texto, tipo) {
  const mensaje = document.getElementById(id);
  mensaje.hidden = false;
  mensaje.className = "mensaje " + tipo;
  mensaje.textContent = texto;
}

function obtenerModalidad() {
  const opciones = document.querySelectorAll('input[name="modalidad"]');
  for (let i = 0; i < opciones.length; i++) {
    if (opciones[i].checked) return opciones[i].value;
  }
  return "recoger";
}

function actualizarCamposDomicilio() {
  const esDomicilio = obtenerModalidad() === "domicilio";
  const campos = document.querySelectorAll(".campo-domicilio");
  for (let i = 0; i < campos.length; i++) {
    campos[i].hidden = !esDomicilio;
  }
}

function validarPedidoLocal() {
  const nombre = document.getElementById("pedido-nombre").value.trim();
  const telefono = document.getElementById("pedido-telefono").value.trim();
  const direccion = document.getElementById("pedido-direccion").value.trim();
  const sector = document.getElementById("pedido-sector").value.trim();
  const modalidad = obtenerModalidad();
  const numeroTarjeta = document.getElementById("pago-numero").value.trim();
  const nombreTarjeta = document.getElementById("pago-nombre").value.trim();
  const vencimiento = document.getElementById("pago-vencimiento").value.trim();
  const cvv = document.getElementById("pago-cvv").value.trim();

  if (carrito.length === 0) {
    mostrarMensaje("mensaje-pedido", "Agregue al menos un plato a su pedido.", "error");
    return false;
  }
  if (!nombre) {
    mostrarMensaje("mensaje-pedido", "Indique su nombre.", "error");
    return false;
  }
  if (!telefono) {
    mostrarMensaje("mensaje-pedido", "Indique su teléfono.", "error");
    return false;
  }
  if (modalidad === "domicilio" && (!direccion || !sector)) {
    mostrarMensaje("mensaje-pedido", "Complete dirección y sector para la entrega.", "error");
    return false;
  }
  if (!numeroTarjeta || !nombreTarjeta || !vencimiento || !cvv) {
    mostrarMensaje("mensaje-pedido", "Complete los datos de pago.", "error");
    return false;
  }
  return true;
}

function abrirDetalle(id) {
  const producto = buscarProducto(id);
  if (!producto) return;
  document.getElementById("detalle-imagen").src = producto.imagen;
  document.getElementById("detalle-imagen").alt = producto.nombre;
  document.getElementById("detalle-titulo").textContent = producto.nombre;
  document.getElementById("detalle-descripcion").textContent = producto.descripcion;
  document.getElementById("detalle-precio").textContent = formatearPrecio(producto.precio);
  document.getElementById("detalle-agregar").setAttribute("data-agregar", String(producto.id));
  abrirModal("modal-detalle");
}

function abrirModal(id) {
  document.getElementById("fondo-modal").classList.add("visible");
  document.getElementById(id).hidden = false;
}

function cerrarModales() {
  document.getElementById("fondo-modal").classList.remove("visible");
  document.getElementById("modal-detalle").hidden = true;
  document.getElementById("modal-confirmacion").hidden = true;
}

async function confirmarPedido(evento) {
  evento.preventDefault();
  if (enviandoPedido || !validarPedidoLocal()) return;

  const boton = document.getElementById("boton-pagar");
  enviandoPedido = true;
  boton.disabled = true;
  boton.textContent = "Procesando...";
  mostrarMensaje("mensaje-pedido", "Confirmando su pedido...", "exito");

  const cuerpo = {
    cliente: {
      nombre: document.getElementById("pedido-nombre").value.trim(),
      telefono: document.getElementById("pedido-telefono").value.trim(),
      modalidad: obtenerModalidad(),
      direccion: document.getElementById("pedido-direccion").value.trim(),
      sector: document.getElementById("pedido-sector").value.trim()
    },
    items: carrito.map(function (item) {
      return { id: item.id, cantidad: item.cantidad };
    }),
    pago: {
      numeroTarjeta: document.getElementById("pago-numero").value.trim(),
      nombreTarjeta: document.getElementById("pago-nombre").value.trim(),
      vencimiento: document.getElementById("pago-vencimiento").value.trim(),
      cvv: document.getElementById("pago-cvv").value.trim()
    }
  };

  try {
    const respuesta = await fetch("/api/pedidos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(cuerpo)
    });
    const datos = await respuesta.json();

    if (!respuesta.ok) {
      mostrarMensaje("mensaje-pedido", datos.error || "No pudimos completar el pago.", "error");
      return;
    }

    const pedido = datos.pedido;
    let listaProductos = "";
    for (let i = 0; i < pedido.productos.length; i++) {
      const item = pedido.productos[i];
      listaProductos +=
        "<p>" + item.cantidad + " × " + item.nombre + " — " + formatearPrecio(item.subtotal) + "</p>";
    }

    document.getElementById("confirmacion-contenido").innerHTML =
      '<div class="resumen-pedido">' +
        "<p><strong>Pedido #" + pedido.numeroPedido + "</strong></p>" +
        "<p>" + pedido.nombre + "</p>" +
        listaProductos +
        "<p><strong>Total " + formatearPrecio(pedido.total) + "</strong></p>" +
        "<p>Guarde su número para consultar el estado cuando lo desee.</p>" +
      "</div>";

    vaciarCarrito();
    document.getElementById("formulario-pedido").reset();
    actualizarCamposDomicilio();
    document.getElementById("mensaje-pedido").hidden = true;
    cerrarCarrito();
    abrirModal("modal-confirmacion");
  } catch (error) {
    mostrarMensaje("mensaje-pedido", "No pudimos conectar. Inténtelo de nuevo.", "error");
  } finally {
    enviandoPedido = false;
    boton.disabled = false;
    boton.textContent = "Confirmar y pagar";
  }
}

async function enviarContacto(evento) {
  evento.preventDefault();
  const nombre = document.getElementById("contacto-nombre").value.trim();
  const correo = document.getElementById("contacto-correo").value.trim();
  const mensaje = document.getElementById("contacto-mensaje").value.trim();

  if (!nombre || !correo || correo.indexOf("@") === -1 || !mensaje) {
    mostrarMensaje("mensaje-contacto", "Complete todos los campos con un correo válido.", "error");
    return;
  }

  try {
    const respuesta = await fetch("/api/contacto", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nombre: nombre, correo: correo, mensaje: mensaje })
    });
    const datos = await respuesta.json();
    if (!respuesta.ok) {
      mostrarMensaje("mensaje-contacto", datos.error || "No pudimos enviar el mensaje.", "error");
      return;
    }
    mostrarMensaje("mensaje-contacto", "Gracias. Hemos recibido su mensaje.", "exito");
    document.getElementById("formulario-contacto").reset();
  } catch (error) {
    mostrarMensaje("mensaje-contacto", "No pudimos enviar el mensaje ahora.", "error");
  }
}

async function enviarReserva(evento) {
  evento.preventDefault();
  const nombre = document.getElementById("reserva-nombre").value.trim();
  const telefono = document.getElementById("reserva-telefono").value.trim();
  const fecha = document.getElementById("reserva-fecha").value;
  const hora = document.getElementById("reserva-hora").value;
  const personas = document.getElementById("reserva-personas").value;

  if (!nombre || !telefono || !fecha || !hora) {
    mostrarMensaje("mensaje-reserva", "Complete nombre, teléfono, fecha y hora.", "error");
    return;
  }

  try {
    const respuesta = await fetch("/api/reservas", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        nombre: nombre,
        telefono: telefono,
        fecha: fecha,
        hora: hora,
        personas: Number(personas)
      })
    });
    const datos = await respuesta.json();
    if (!respuesta.ok) {
      mostrarMensaje("mensaje-reserva", datos.error || "No pudimos registrar la reserva.", "error");
      return;
    }
    mostrarMensaje(
      "mensaje-reserva",
      "Reserva recibida. Le confirmaremos por teléfono a la brevedad.",
      "exito"
    );
    document.getElementById("formulario-reserva").reset();
  } catch (error) {
    mostrarMensaje("mensaje-reserva", "No pudimos registrar la reserva ahora.", "error");
  }
}

async function consultarPedido(evento) {
  evento.preventDefault();
  const caja = document.getElementById("resultado-seguimiento");
  const numero = document.getElementById("numero-seguimiento").value.trim().replace("#", "");
  caja.hidden = false;

  if (!numero) {
    caja.innerHTML = "<p>Indique el número de su pedido.</p>";
    return;
  }

  caja.innerHTML = "<p>Consultando...</p>";
  try {
    const respuesta = await fetch("/api/pedidos/" + encodeURIComponent(numero));
    const datos = await respuesta.json();
    if (!respuesta.ok) {
      caja.innerHTML = "<p>No encontramos ese número.</p>";
      return;
    }
    let platos = "";
    for (let i = 0; i < datos.productos.length; i++) {
      platos += "<p>" + datos.productos[i].cantidad + " × " + datos.productos[i].nombre + "</p>";
    }
    caja.innerHTML =
      "<p><strong>Pedido #" + datos.pedido.numeroPedido + "</strong></p>" +
      "<p>Estado: Confirmado</p>" +
      platos +
      "<p><strong>" + formatearPrecio(datos.pedido.total) + "</strong></p>";
  } catch (error) {
    caja.innerHTML = "<p>No pudimos consultar el pedido.</p>";
  }
}

async function cargarProductos() {
  const respuesta = await fetch("/api/productos");
  if (!respuesta.ok) throw new Error("Error al cargar menú");
  productos = await respuesta.json();
  mostrarDestacados();
  aplicarFiltros();
}

function abrirCarrito() {
  document.getElementById("panel-carrito").classList.add("abierto");
  document.getElementById("fondo-carrito").classList.add("visible");
}

function cerrarCarrito() {
  document.getElementById("panel-carrito").classList.remove("abierto");
  document.getElementById("fondo-carrito").classList.remove("visible");
}

function actualizarHeaderAlScroll() {
  const encabezado = document.getElementById("encabezado");
  if (window.scrollY > 40) {
    encabezado.classList.add("scrolled");
  } else {
    encabezado.classList.remove("scrolled");
  }
}

function parallaxHero() {
  const capa = document.getElementById("heroe-parallax");
  if (!capa) return;
  const desplazamiento = window.scrollY * 0.18;
  capa.style.transform = "translate3d(0, " + desplazamiento + "px, 0)";
}

function prepararRevelado() {
  const bloques = document.querySelectorAll(".revelar");
  if (!("IntersectionObserver" in window)) {
    for (let i = 0; i < bloques.length; i++) bloques[i].classList.add("visible");
    return;
  }
  const observador = new IntersectionObserver(
    function (entradas) {
      for (let i = 0; i < entradas.length; i++) {
        if (entradas[i].isIntersecting) {
          entradas[i].target.classList.add("visible");
          observador.unobserve(entradas[i].target);
        }
      }
    },
    { threshold: 0.12 }
  );
  for (let i = 0; i < bloques.length; i++) observador.observe(bloques[i]);
}

function prepararEventos() {
  const botonNavegacion = document.querySelector(".boton-navegacion");
  const navegacion = document.getElementById("navegacion");

  botonNavegacion.addEventListener("click", function () {
    const abierta = navegacion.classList.toggle("abierta");
    botonNavegacion.setAttribute("aria-expanded", abierta ? "true" : "false");
  });

  const enlaces = navegacion.querySelectorAll("a");
  for (let i = 0; i < enlaces.length; i++) {
    enlaces[i].addEventListener("click", function () {
      navegacion.classList.remove("abierta");
      botonNavegacion.setAttribute("aria-expanded", "false");
    });
  }

  const filtros = document.querySelectorAll(".boton-filtro");
  for (let i = 0; i < filtros.length; i++) {
    filtros[i].addEventListener("click", function () {
      filtrarProductos(this.getAttribute("data-categoria"));
    });
  }

  document.body.addEventListener("click", function (evento) {
    const agregar = evento.target.closest("[data-agregar]");
    const detalle = evento.target.closest("[data-detalle]");
    const mas = evento.target.closest("[data-mas]");
    const menos = evento.target.closest("[data-menos]");
    const eliminar = evento.target.closest("[data-eliminar]");

    if (agregar) {
      agregarAlCarrito(Number(agregar.getAttribute("data-agregar")));
      cerrarModales();
    }
    if (detalle) abrirDetalle(Number(detalle.getAttribute("data-detalle")));
    if (mas) cambiarCantidad(Number(mas.getAttribute("data-mas")), 1);
    if (menos) cambiarCantidad(Number(menos.getAttribute("data-menos")), -1);
    if (eliminar) eliminarDelCarrito(Number(eliminar.getAttribute("data-eliminar")));
  });

  document.getElementById("abrir-pedido").addEventListener("click", abrirCarrito);
  document.querySelector(".panel-pedido .boton-cerrar").addEventListener("click", cerrarCarrito);
  document.getElementById("fondo-carrito").addEventListener("click", cerrarCarrito);
  document.getElementById("boton-vaciar").addEventListener("click", vaciarCarrito);

  const radios = document.querySelectorAll('input[name="modalidad"]');
  for (let i = 0; i < radios.length; i++) {
    radios[i].addEventListener("change", actualizarCamposDomicilio);
  }

  document.getElementById("formulario-pedido").addEventListener("submit", confirmarPedido);
  document.getElementById("formulario-contacto").addEventListener("submit", enviarContacto);
  document.getElementById("formulario-reserva").addEventListener("submit", enviarReserva);
  document.getElementById("formulario-seguimiento").addEventListener("submit", consultarPedido);
  document.getElementById("buscar-producto").addEventListener("input", function () {
    buscarProductos(this.value);
  });

  document.getElementById("fondo-modal").addEventListener("click", cerrarModales);
  const cerrar = document.querySelectorAll("[data-cerrar-modal]");
  for (let i = 0; i < cerrar.length; i++) {
    cerrar[i].addEventListener("click", cerrarModales);
  }

  document.addEventListener("keydown", function (evento) {
    if (evento.key === "Escape") {
      cerrarModales();
      cerrarCarrito();
    }
  });

  window.addEventListener("scroll", function () {
    actualizarHeaderAlScroll();
    parallaxHero();
  }, { passive: true });
}

async function iniciarAplicacion() {
  actualizarCarrito();
  actualizarCamposDomicilio();
  prepararEventos();
  prepararRevelado();
  actualizarHeaderAlScroll();

  try {
    await cargarProductos();
  } catch (error) {
    document.getElementById("lista-productos").innerHTML =
      '<p class="vacio">La carta estará disponible en un momento.</p>';
  }
}

iniciarAplicacion();
