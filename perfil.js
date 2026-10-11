import {
  getUsuarioActivo,
  cerrarSesion,
  obtenerPerfil,
  guardarPerfilDatos,
  borrarPerfil,
  eliminarNotificaciones,
  esAdmin,
  marcarAdminEliminado,
} from "./storage.js";

// Devuelve los datos de perfil de un usuario (vacíos si no existen).
export function cargarPerfil(correo) {
  return obtenerPerfil(correo);
}

// Guarda los datos de perfil. Exige el correo del usuario.
export function guardarPerfil(correo, datos) {
  if (!correo) return "Error: sin sesión activa";
  guardarPerfilDatos(correo, datos);
  return "Perfil actualizado correctamente ✅";
}

// Cambia la contraseña del usuario (el correo es su identificador y no se edita).
export function cambiarPassword(correo, nueva) {
  if (!correo) return "Error: sin sesión activa";
  if (!nueva || nueva.trim() === "") return "Error: contraseña vacía";
  localStorage.setItem(correo, nueva);
  return "Contraseña actualizada correctamente ✅";
}

// Elimina la cuenta completa: credencial, perfil, notificaciones y sesión.
// Si es la cuenta de administrador, se marca para que no se recree sola.
export function eliminarCuenta(correo) {
  if (!correo) return "Error: sin sesión activa";
  if (esAdmin(correo)) marcarAdminEliminado();
  localStorage.removeItem(correo); // credencial (correo → contraseña)
  borrarPerfil(correo);
  eliminarNotificaciones(correo);
  cerrarSesion();
  return "Cuenta eliminada ❌";
}

// --- Código para navegador (DOM) ---
const form = document.getElementById("perfilForm");
if (form) {
  const correoActivo = getUsuarioActivo();
  const mensaje = document.getElementById("mensajePerfil");
  const decir = (t) => { if (mensaje) mensaje.textContent = t; };

  // El administrador regresa a su panel; el cliente, a su inicio.
  const volver = document.getElementById("btnVolver");
  if (volver) {
    volver.onclick = () => (window.location.href = esAdmin(correoActivo) ? "home_admin.html" : "home_cliente.html");
  }

  if (!correoActivo) {
    decir("Debes iniciar sesión para ver tu perfil.");
    form.querySelectorAll("input, button").forEach((el) => (el.disabled = true));
  } else {
    const perfil = cargarPerfil(correoActivo);
    document.getElementById("nombre").value = perfil.nombre || "";
    document.getElementById("ciudad").value = perfil.ciudad || "";
    document.getElementById("direccion").value = perfil.direccion || "";
    document.getElementById("correo").value = correoActivo;
    document.getElementById("correo").readOnly = true;

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      let resultado = guardarPerfil(correoActivo, {
        nombre: document.getElementById("nombre").value,
        ciudad: document.getElementById("ciudad").value,
        direccion: document.getElementById("direccion").value,
        correo: correoActivo,
      });
      const campoPassword = document.getElementById("nuevaPassword");
      if (campoPassword && campoPassword.value !== "") {
        resultado += " " + cambiarPassword(correoActivo, campoPassword.value);
        campoPassword.value = "";
      }
      decir(resultado);
    });

    document.querySelector(".eliminar").addEventListener("click", () => {
      const aviso = esAdmin(correoActivo)
        ? "Eres el administrador. Si eliminas tu cuenta nadie podrá moderar reportes hasta que vuelvas a registrar este correo. ¿Seguro?"
        : "¿Seguro que deseas eliminar tu cuenta?";
      if (confirm(aviso)) {
        eliminarCuenta(correoActivo);
        window.location.href = "index.html"; // volver al login
      }
    });
  }
}
