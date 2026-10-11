import { renderNotificaciones } from "../notificaciones.js";
import { obtenerNotificaciones } from "../storage.js";
import { enviarNotificacion } from "../notificaciones.js";

describe("Pruebas unitarias de notificaciones", () => {
    beforeEach(() => {
        document.body.innerHTML = `
      <form id="formReporte">
        <input id="titulo" value="Mensaje de prueba" />
        <p id="mensajeNotificacion"></p>
      </form>
    `;
    });

    test("Enviar notificación vacía", () => {
        expect(enviarNotificacion("")).toBe("Error: mensaje vacío");
        expect(document.getElementById("mensajeNotificacion").textContent)
            .toBe("Error: mensaje vacío");
    });

    test("Enviar notificación válida", () => {
        expect(enviarNotificacion("Hola mundo")).toBe("Notificación enviada correctamente ✅");
        expect(document.getElementById("mensajeNotificacion").textContent)
            .toBe("Notificación enviada correctamente ✅");
    });
});

describe("Pruebas unitarias de notificaciones – almacenamiento y vista", () => {
    beforeEach(() => {
        localStorage.clear();
        document.body.innerHTML = `<div id="lista"></div><p id="mensajeNotificacion"></p>`;
    });

    test("Enviar una notificación a un usuario la guarda", () => {
        enviarNotificacion("Tu reporte fue aprobado", "ana@test.com");
        expect(obtenerNotificaciones("ana@test.com")).toHaveLength(1);
    });

    test("Una notificación vacía no se guarda", () => {
        enviarNotificacion("   ", "ana@test.com");
        expect(obtenerNotificaciones("ana@test.com")).toHaveLength(0);
    });

    test("Sin notificaciones se muestra el mensaje por defecto", () => {
        const lista = document.getElementById("lista");
        renderNotificaciones(lista, []);
        expect(lista.textContent).toBe("No tienes notificaciones nuevas.");
    });

    test("Con notificaciones se muestra cada una", () => {
        const lista = document.getElementById("lista");
        renderNotificaciones(lista, [{ id: "1", mensaje: "Hola", fecha: new Date().toISOString() }]);
        expect(lista.textContent).toContain("Hola");
    });
});
