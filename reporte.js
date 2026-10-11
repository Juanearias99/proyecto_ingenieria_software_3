import { ADMINS, getUsuarioActivo, guardarReporte, crearId, agregarNotificacion } from "./storage.js";

// Valida el formato "lat,long" con rangos válidos (lat -90..90, long -180..180).
export function validarUbicacion(ubicacion) {
  if (!ubicacion) return false;
  const m = /^\s*(-?\d{1,3}(?:\.\d+)?)\s*,\s*(-?\d{1,3}(?:\.\d+)?)\s*$/.exec(ubicacion);
  if (!m) return false;
  const lat = parseFloat(m[1]);
  const lon = parseFloat(m[2]);
  return lat >= -90 && lat <= 90 && lon >= -180 && lon <= 180;
}

// Valida y, si se entregan datos y autor, guarda el reporte como "pendiente".
export function enviarReporte(titulo, datos = null, autor = null) {
  const mensaje = document.getElementById("mensajeReporte");
  const responder = (texto) => {
    if (mensaje) mensaje.textContent = texto;
    return texto;
  };

  if (!titulo || titulo.trim() === "") {
    return responder("Error: título vacío ❌");
  }

  if (datos) {
    if (!validarUbicacion(datos.ubicacion)) {
      return responder("Error: ubicación inválida, use el formato lat,long ❌");
    }
    guardarReporte({
      id: crearId(),
      titulo: titulo.trim(),
      categoria: datos.categoria,
      descripcion: datos.descripcion,
      ubicacion: datos.ubicacion.trim(),
      imagen: datos.imagen || null,
      autor,
      fecha: new Date().toISOString(),
      estado: "pendiente",
    });
    if (autor) {
      agregarNotificacion(autor, `Tu reporte "${titulo.trim()}" fue enviado y está pendiente de revisión.`);
    }
    // Avisar a los administradores que hay un reporte nuevo por revisar.
    ADMINS.forEach((admin) =>
      agregarNotificacion(admin, `Nuevo reporte pendiente de revisión: "${titulo.trim()}" (autor: ${autor || "desconocido"}).`)
    );
  }

  return responder("Reporte enviado correctamente ✅");
}

// Lee una imagen y la reduce para que quepa en localStorage.
export function leerImagen(archivo, anchoMax = 480) {
  return new Promise((resolve) => {
    if (!archivo) return resolve(null);
    const lector = new FileReader();
    lector.onerror = () => resolve(null);
    lector.onload = () => {
      const img = new Image();
      img.onerror = () => resolve(null);
      img.onload = () => {
        const escala = Math.min(1, anchoMax / img.width);
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * escala);
        canvas.height = Math.round(img.height * escala);
        canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.7));
      };
      img.src = lector.result;
    };
    lector.readAsDataURL(archivo);
  });
}

// --- Código para navegador (DOM) ---
const formReporte = document.getElementById("reporteForm");
if (formReporte) {
  const autor = getUsuarioActivo();
  if (!autor) {
    document.getElementById("mensajeReporte").textContent = "Debes iniciar sesión para crear un reporte.";
    formReporte.querySelectorAll("input, select, textarea, button.btn:not(.volver)").forEach((el) => (el.disabled = true));
  } else {
    formReporte.addEventListener("submit", async (e) => {
      e.preventDefault();
      const imagen = await leerImagen(document.getElementById("imagen").files[0]);
      const resultado = enviarReporte(
        document.getElementById("titulo").value,
        {
          categoria: document.getElementById("categoria").value,
          descripcion: document.getElementById("descripcion").value,
          ubicacion: document.getElementById("ubicacion").value,
          imagen,
        },
        autor
      );
      if (resultado.startsWith("Reporte enviado")) formReporte.reset();
    });
  }
}
