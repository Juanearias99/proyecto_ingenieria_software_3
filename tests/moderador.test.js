import { rechazarReporte, aprobarReporteGuardado, rechazarReporteGuardado } from "../moderador.js";
import { guardarReporte, buscarReporte, obtenerNotificaciones } from "../storage.js";
import { aprobarReporte } from "../moderador.js";

describe("Pruebas de Moderador", () => {
    beforeEach(() => {
        document.body.innerHTML = `<p id="mensajeModerador"></p>`;
    });

    test("Aprobar reporte válido", () => {
        const reporte = { id: 1, estado: "pendiente" };
        expect(aprobarReporte(reporte)).toBe("Reporte aprobado");
        expect(document.getElementById("mensajeModerador").textContent)
            .toBe("Reporte aprobado");
    });

    test("Aprobar reporte inválido", () => {
        expect(aprobarReporte(null)).toBe("Error: reporte no encontrado");
        expect(document.getElementById("mensajeModerador").textContent)
            .toBe("Error: reporte no encontrado");
    });
});

describe("Pruebas de Moderador – estado y persistencia", () => {
    const nuevo = () => guardarReporte({ id: "r1", titulo: "Hueco", autor: "ana@test.com", estado: "pendiente" });

    beforeEach(() => {
        localStorage.clear();
        document.body.innerHTML = `<p id="mensajeModerador"></p>`;
    });

    test("Aprobar un reporte cambia su estado a aprobado", () => {
        const reporte = { id: 1, estado: "pendiente" };
        aprobarReporte(reporte);
        expect(reporte.estado).toBe("aprobado");
    });

    test("Rechazar un reporte válido cambia su estado a rechazado", () => {
        const reporte = { id: 1, estado: "pendiente" };
        expect(rechazarReporte(reporte)).toBe("Reporte rechazado");
        expect(reporte.estado).toBe("rechazado");
    });

    test("Rechazar un reporte inválido devuelve error", () => {
        expect(rechazarReporte(undefined)).toBe("Error: reporte no encontrado");
    });

    test("Aprobar un reporte guardado persiste el estado y notifica al autor", () => {
        nuevo();
        expect(aprobarReporteGuardado("r1")).toBe("Reporte aprobado");
        expect(buscarReporte("r1").estado).toBe("aprobado");
        expect(obtenerNotificaciones("ana@test.com")).toHaveLength(1);
    });

    test("Rechazar un reporte guardado persiste el estado y notifica al autor", () => {
        nuevo();
        rechazarReporteGuardado("r1");
        expect(buscarReporte("r1").estado).toBe("rechazado");
        expect(obtenerNotificaciones("ana@test.com")[0].mensaje).toContain("rechazado");
    });

    test("Aprobar un id inexistente devuelve error y no crea notificaciones", () => {
        expect(aprobarReporteGuardado("no-existe")).toBe("Error: reporte no encontrado");
        expect(localStorage.length).toBe(0);
    });
});
