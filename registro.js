import { sembrarAdmin, esAdmin, limpiarAdminEliminado } from "./storage.js";
import { guardarPerfil } from "./perfil.js";

// Función pura para pruebas y lógica.
// ciudad y direccion son opcionales para mantener compatibilidad con las pruebas.
export function registrarUsuario(nombre, correo, password, ciudad = "", direccion = "") {
  if (!nombre || !correo || !password) {
    return "Datos incompletos";
  }

  const usuarioExistente = localStorage.getItem(correo);
  if (usuarioExistente) {
    return "Usuario ya existe";
  }

  localStorage.setItem(correo, password);
  if (esAdmin(correo)) limpiarAdminEliminado();
  guardarPerfil(correo, { nombre, ciudad, direccion, correo });
  return "Registro exitoso";
}

// --- Código para navegador (DOM) ---
const formRegistro = document.getElementById("registroForm");
if (formRegistro) {
  sembrarAdmin(); // evita que alguien registre primero la cuenta de administrador

  formRegistro.addEventListener("submit", (e) => {
    e.preventDefault();
    const nombre = document.getElementById("nombre").value;
    const ciudad = document.getElementById("ciudad").value;
    const direccion = document.getElementById("direccion").value;
    const correo = document.getElementById("email").value;
    const password = document.getElementById("password").value;

    const resultado = registrarUsuario(nombre, correo, password, ciudad, direccion);
    const mensaje = document.getElementById("mensaje");
    if (mensaje) mensaje.textContent = resultado;
  });
}
