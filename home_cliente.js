import { obtenerReportes, getUsuarioActivo } from "./storage.js";
import { renderReportes } from "./reporte_vista.js";

// --- Código para navegador (DOM) ---
const lista = document.getElementById("listaReportes");
if (lista) {
  const usuario = getUsuarioActivo();
  if (!usuario) {
    window.location.href = "index.html";
  } else {
    const todos = obtenerReportes();
    renderReportes(lista, todos.filter((r) => r.estado === "aprobado").reverse(), "Aún no hay reportes publicados.");
    const mios = document.getElementById("misReportes");
    if (mios) {
      renderReportes(mios, todos.filter((r) => r.autor === usuario).reverse(), "Todavía no has creado reportes.", true);
    }
  }
}
