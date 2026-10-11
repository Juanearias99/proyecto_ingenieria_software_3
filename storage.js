// Capa de almacenamiento compartida (localStorage) para reportes, notificaciones,
// perfiles y sesión. Las claves de la app llevan prefijo "app:" para no chocar
// con las credenciales, que se guardan con el correo como clave.

export const ADMINS = ["admin@gmail.com"];
const CLAVE_REPORTES = "app:reportes";
const CLAVE_NOTIFICACIONES = "app:notificaciones";
const CLAVE_SESION = "usuarioActivo";
const CLAVE_ADMIN_ELIMINADO = "app:adminEliminado";

function leer(clave, porDefecto) {
  try {
    const valor = localStorage.getItem(clave);
    return valor ? JSON.parse(valor) : porDefecto;
  } catch (e) {
    return porDefecto;
  }
}

function escribir(clave, valor) {
  localStorage.setItem(clave, JSON.stringify(valor));
}

export function crearId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

// --- Sesión y roles ---
export function esAdmin(correo) {
  return ADMINS.includes(correo);
}

// Garantiza que exista la cuenta de administrador predefinida, salvo que el
// propio administrador la haya eliminado (en ese caso no se vuelve a crear sola).
export function sembrarAdmin() {
  if (localStorage.getItem(CLAVE_ADMIN_ELIMINADO)) return;
  ADMINS.forEach((correo) => {
    if (!localStorage.getItem(correo)) localStorage.setItem(correo, "123");
  });
}

export function marcarAdminEliminado() {
  localStorage.setItem(CLAVE_ADMIN_ELIMINADO, "1");
}

// Se llama cuando el administrador vuelve a registrarse: reactiva la protección.
export function limpiarAdminEliminado() {
  localStorage.removeItem(CLAVE_ADMIN_ELIMINADO);
}

export function getUsuarioActivo() {
  return localStorage.getItem(CLAVE_SESION);
}

export function setUsuarioActivo(correo) {
  localStorage.setItem(CLAVE_SESION, correo);
}

export function cerrarSesion() {
  localStorage.removeItem(CLAVE_SESION);
}

// --- Reportes ---
export function obtenerReportes() {
  return leer(CLAVE_REPORTES, []);
}

export function guardarReporte(reporte) {
  const lista = obtenerReportes();
  lista.push(reporte);
  escribir(CLAVE_REPORTES, lista);
  return reporte;
}

export function actualizarReporte(reporte) {
  const lista = obtenerReportes().map((r) => (r.id === reporte.id ? reporte : r));
  escribir(CLAVE_REPORTES, lista);
  return reporte;
}

export function buscarReporte(id) {
  return obtenerReportes().find((r) => r.id === id) || null;
}

// --- Notificaciones ---
export function agregarNotificacion(correo, mensaje) {
  const lista = leer(CLAVE_NOTIFICACIONES, []);
  const notificacion = { id: crearId(), correo, mensaje, fecha: new Date().toISOString() };
  lista.push(notificacion);
  escribir(CLAVE_NOTIFICACIONES, lista);
  return notificacion;
}

export function obtenerNotificaciones(correo) {
  return leer(CLAVE_NOTIFICACIONES, [])
    .filter((n) => n.correo === correo)
    .sort((a, b) => b.fecha.localeCompare(a.fecha));
}

export function eliminarNotificaciones(correo) {
  escribir(CLAVE_NOTIFICACIONES, leer(CLAVE_NOTIFICACIONES, []).filter((n) => n.correo !== correo));
}

// --- Perfil ---
export function obtenerPerfil(correo) {
  return leer("app:perfil:" + correo, { nombre: "", ciudad: "", direccion: "", correo });
}

export function guardarPerfilDatos(correo, datos) {
  escribir("app:perfil:" + correo, { ...datos, correo: datos.correo || correo });
}

export function borrarPerfil(correo) {
  localStorage.removeItem("app:perfil:" + correo);
}
