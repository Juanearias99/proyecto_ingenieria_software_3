import { ADMINS, sembrarAdmin, setUsuarioActivo, cerrarSesion } from "./storage.js";

// Función pura para pruebas y lógica.
// El rol de administrador solo lo tienen las cuentas predefinidas (ADMINS);
// que el correo contenga la palabra "admin" ya no otorga privilegios.
export function validarLogin(correo, password) {
  const storedPass = localStorage.getItem(correo);

  if (storedPass && storedPass === password) {
    return ADMINS.includes(correo) ? "admin" : "cliente";
  } else {
    return false;
  }
}

// --- Código para navegador (DOM) ---
const formLogin = document.getElementById("loginForm");
if (formLogin) {
  sembrarAdmin();
  cerrarSesion(); // llegar al login equivale a cerrar la sesión anterior

  formLogin.addEventListener("submit", (e) => {
    e.preventDefault();
    const correo = document.getElementById("email").value;
    const password = document.getElementById("password").value;

    const resultado = validarLogin(correo, password);
    const mensaje = document.getElementById("mensaje");

    if (resultado === "admin") {
      setUsuarioActivo(correo);
      mensaje.textContent = `Bienvenido administrador 👋 (${correo})`;
      setTimeout(() => (window.location.href = "home_admin.html"), 1500);
    } else if (resultado === "cliente") {
      setUsuarioActivo(correo);
      mensaje.textContent = `Bienvenido cliente 👋 (${correo})`;
      setTimeout(() => (window.location.href = "home_cliente.html"), 1500);
    } else {
      mensaje.textContent = "Usuario o contraseña incorrectos ❌";
    }
  });
}
