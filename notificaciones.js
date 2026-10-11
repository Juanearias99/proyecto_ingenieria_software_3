import { getUsuarioActivo, esAdmin, agregarNotificacion, obtenerNotificaciones } from "./storage.js";

// Valida el mensaje y, si se indica el destinatario, guarda la notificación.
export function enviarNotificacion(mensaje, correo = null) {
  const elemento = document.getElementById("mensajeNotificacion");
  if (!mensaje || mensaje.trim() === "") {
    if (elemento) elemento.textContent = "Error: mensaje vacío";
    return "Error: mensaje vacío";
  }

  if (correo) agregarNotificacion(correo, mensaje.trim());
  if (elemento) elemento.textContent = "Notificación enviada correctamente ✅";
  return "Notificación enviada correctamente ✅";
}

export function renderNotificaciones(contenedor, notificaciones) {
  contenedor.replaceChildren();
  if (notificaciones.length === 0) {
    const p = document.createElement("p");
    p.textContent = "No tienes notificaciones nuevas.";
    contenedor.appendChild(p);
    return;
  }
  notificaciones.forEach((n) => {
    const item = document.createElement("div");
    item.className = "reporte";
    const texto = document.createElement("p");
    texto.textContent = n.mensaje;
    const fecha = document.createElement("p");
    fecha.className = "meta";
    fecha.textContent = new Date(n.fecha).toLocaleString("es-CO");
    item.append(texto, fecha);
    contenedor.appendChild(item);
  });
}

// --- Código para navegador (DOM) ---
const lista = document.getElementById("listaNotificaciones");
if (lista) {
  const usuario = getUsuarioActivo();
  const volver = document.getElementById("btnVolver");
  if (volver) {
    // El administrador regresa a su panel; el cliente, a su inicio.
    volver.onclick = () => (window.location.href = esAdmin(usuario) ? "home_admin.html" : "home_cliente.html");
  }
  if (!usuario) {
    lista.textContent = "Debes iniciar sesión para ver tus notificaciones.";
  } else {
    renderNotificaciones(lista, obtenerNotificaciones(usuario));
  }
}
