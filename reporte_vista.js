// Construye la tarjeta de un reporte usando textContent (evita inyección de HTML).
export function crearTarjetaReporte(reporte, mostrarEstado = false) {
  const tarjeta = document.createElement("div");
  tarjeta.className = "reporte";

  const titulo = document.createElement("h3");
  titulo.textContent = reporte.titulo;
  tarjeta.appendChild(titulo);

  const meta = document.createElement("p");
  meta.className = "meta";
  meta.textContent = `${reporte.categoria} · ${reporte.ubicacion} · ${new Date(reporte.fecha).toLocaleDateString("es-CO")}`;
  tarjeta.appendChild(meta);

  const desc = document.createElement("p");
  desc.textContent = reporte.descripcion;
  tarjeta.appendChild(desc);

  if (reporte.imagen) {
    const img = document.createElement("img");
    img.src = reporte.imagen;
    img.alt = "Imagen del reporte";
    tarjeta.appendChild(img);
  }

  if (mostrarEstado) {
    const estado = document.createElement("span");
    estado.className = "estado " + reporte.estado;
    estado.textContent = reporte.estado;
    tarjeta.appendChild(estado);
  }
  return tarjeta;
}

export function renderReportes(contenedor, reportes, textoVacio, mostrarEstado = false) {
  contenedor.replaceChildren();
  if (reportes.length === 0) {
    const p = document.createElement("p");
    p.textContent = textoVacio;
    contenedor.appendChild(p);
    return;
  }
  reportes.forEach((r) => contenedor.appendChild(crearTarjetaReporte(r, mostrarEstado)));
}
