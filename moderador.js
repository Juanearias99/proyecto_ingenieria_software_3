import {
  getUsuarioActivo,
  esAdmin,
  obtenerReportes,
  buscarReporte,
  actualizarReporte,
  agregarNotificacion,
  obtenerNotificaciones,
} from "./storage.js";
import { crearTarjetaReporte } from "./reporte_vista.js";

export function aprobarReporte(reporte) {
  if (!reporte || typeof reporte !== "object") {
    const mensaje = document.getElementById("mensajeModerador");
    if (mensaje) mensaje.textContent = "Error: reporte no encontrado";
    return "Error: reporte no encontrado";
  }

  reporte.estado = "aprobado";
  const mensaje = document.getElementById("mensajeModerador");
  if (mensaje) mensaje.textContent = "Reporte aprobado";
  return "Reporte aprobado";
}

export function rechazarReporte(reporte) {
  if (!reporte || typeof reporte !== "object") {
    const mensaje = document.getElementById("mensajeModerador");
    if (mensaje) mensaje.textContent = "Error: reporte no encontrado";
    return "Error: reporte no encontrado";
  }

  reporte.estado = "rechazado";
  const mensaje = document.getElementById("mensajeModerador");
  if (mensaje) mensaje.textContent = "Reporte rechazado";
  return "Reporte rechazado";
}

// Aprueba un reporte guardado, persiste el cambio y notifica al autor.
export function aprobarReporteGuardado(id) {
  const reporte = buscarReporte(id);
  const resultado = aprobarReporte(reporte);
  if (reporte) {
    actualizarReporte(reporte);
    agregarNotificacion(reporte.autor, `Tu reporte "${reporte.titulo}" fue aprobado y ya es visible para la comunidad.`);
  }
  return resultado;
}

export function rechazarReporteGuardado(id) {
  const reporte = buscarReporte(id);
  const resultado = rechazarReporte(reporte);
  if (reporte) {
    actualizarReporte(reporte);
    agregarNotificacion(reporte.autor, `Tu reporte "${reporte.titulo}" fue rechazado por el moderador.`);
  }
  return resultado;
}

export function renderPendientes(contenedor) {
  const pendientes = obtenerReportes().filter((r) => r.estado === "pendiente");
  contenedor.replaceChildren();
  if (pendientes.length === 0) {
    const p = document.createElement("p");
    p.textContent = "No hay reportes pendientes de verificación.";
    contenedor.appendChild(p);
    return;
  }
  pendientes.forEach((r) => {
    const tarjeta = crearTarjetaReporte(r);
    const autor = document.createElement("p");
    autor.className = "meta";
    autor.textContent = "Autor: " + r.autor;
    tarjeta.appendChild(autor);

    const acciones = document.createElement("div");
    acciones.className = "botones";
    const aprobar = document.createElement("button");
    aprobar.type = "button";
    aprobar.className = "btn registrar aprobar";
    aprobar.textContent = "Aprobar";
    aprobar.addEventListener("click", () => {
      aprobarReporteGuardado(r.id);
      renderPendientes(contenedor);
    });
    const rechazar = document.createElement("button");
    rechazar.type = "button";
    rechazar.className = "btn eliminar rechazar";
    rechazar.textContent = "Rechazar";
    rechazar.addEventListener("click", () => {
      rechazarReporteGuardado(r.id);
      renderPendientes(contenedor);
    });
    acciones.append(aprobar, rechazar);
    tarjeta.appendChild(acciones);
    contenedor.appendChild(tarjeta);
  });
}

// --- Código para navegador (DOM) ---
const contenedor = document.getElementById("reportesPendientes");
if (contenedor) {
  if (!esAdmin(getUsuarioActivo())) {
    contenedor.textContent = "Acceso restringido: inicia sesión como administrador.";
  } else {
    renderPendientes(contenedor);
    const enlace = document.getElementById("enlaceNotificaciones");
    if (enlace) enlace.textContent = `Notificaciones (${obtenerNotificaciones(getUsuarioActivo()).length})`;
  }
}
