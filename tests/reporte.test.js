import { validarUbicacion } from "../reporte.js";
import { obtenerReportes, obtenerNotificaciones } from "../storage.js";
import { enviarReporte } from "../reporte.js";

describe("Pruebas unitarias de reporte", () => {
    beforeEach(() => {
        document.body.innerHTML = `
      <form id="formReporte">
        <input id="titulo" value="Reporte de prueba" />
        <p id="mensajeReporte"></p>
      </form>
    `;
    });

    test("Enviar reporte vacío", () => {
        expect(enviarReporte("")).toBe("Error: título vacío ❌");
        expect(document.getElementById("mensajeReporte").textContent)
            .toBe("Error: título vacío ❌");
    });

    test("Enviar reporte válido", () => {
        expect(enviarReporte("Reporte de sistema")).toBe("Reporte enviado correctamente ✅");
        expect(document.getElementById("mensajeReporte").textContent)
            .toBe("Reporte enviado correctamente ✅");
    });
});

describe("Pruebas unitarias de reporte – ubicación y almacenamiento", () => {
    const datos = { categoria: "Seguridad", descripcion: "Descripción", ubicacion: "4.53,-75.68", imagen: null };

    beforeEach(() => {
        localStorage.clear();
        document.body.innerHTML = `<p id="mensajeReporte"></p>`;
    });

    test.each(["4.53,-75.68", "-90,180", " 4.5 , -75.6 "])("Ubicación válida: %s", (u) => {
        expect(validarUbicacion(u)).toBe(true);
    });

    test.each(["", "abc", "4.53", "91,0", "0,181", "4.53;-75.68"])("Ubicación inválida: '%s'", (u) => {
        expect(validarUbicacion(u)).toBe(false);
    });

    test("Un reporte válido se guarda como pendiente y notifica al autor", () => {
        expect(enviarReporte("Hueco en la vía", datos, "ana@test.com")).toBe("Reporte enviado correctamente ✅");
        const guardados = obtenerReportes();
        expect(guardados).toHaveLength(1);
        expect(guardados[0]).toMatchObject({ titulo: "Hueco en la vía", autor: "ana@test.com", estado: "pendiente" });
        expect(obtenerNotificaciones("ana@test.com")).toHaveLength(1);
    });

    test("Un reporte válido notifica a los administradores", () => {
        enviarReporte("Hueco en la vía", datos, "ana@test.com");
        const avisos = obtenerNotificaciones("admin@gmail.com");
        expect(avisos).toHaveLength(1);
        expect(avisos[0].mensaje).toContain("Nuevo reporte pendiente");
        expect(avisos[0].mensaje).toContain("Hueco en la vía");
    });

    test("Un reporte inválido no notifica a los administradores", () => {
        enviarReporte("Hueco", { ...datos, ubicacion: "xx" }, "ana@test.com");
        expect(obtenerNotificaciones("admin@gmail.com")).toHaveLength(0);
    });

    test("Un reporte con ubicación inválida no se guarda", () => {
        const r = enviarReporte("Hueco", { ...datos, ubicacion: "xx" }, "ana@test.com");
        expect(r).toBe("Error: ubicación inválida, use el formato lat,long ❌");
        expect(obtenerReportes()).toHaveLength(0);
    });

    test("Un reporte con título vacío no se guarda", () => {
        enviarReporte("   ", datos, "ana@test.com");
        expect(obtenerReportes()).toHaveLength(0);
    });
});
