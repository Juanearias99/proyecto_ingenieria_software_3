import {
    guardarReporte, actualizarReporte, obtenerReportes, buscarReporte,
    agregarNotificacion, obtenerNotificaciones,
    esAdmin, sembrarAdmin,
} from "../storage.js";
import { validarLogin } from "../script.js";
import { renderReportes } from "../reporte_vista.js";

describe("Pruebas unitarias de almacenamiento", () => {
    beforeEach(() => {
        localStorage.clear();
    });

    test("Guardar y consultar reportes", () => {
        guardarReporte({ id: "a", titulo: "Uno", estado: "pendiente" });
        guardarReporte({ id: "b", titulo: "Dos", estado: "pendiente" });
        expect(obtenerReportes()).toHaveLength(2);
        expect(buscarReporte("b").titulo).toBe("Dos");
    });

    test("Buscar un reporte inexistente devuelve null", () => {
        expect(buscarReporte("zzz")).toBeNull();
    });

    test("Actualizar un reporte modifica solo ese reporte", () => {
        guardarReporte({ id: "a", estado: "pendiente" });
        guardarReporte({ id: "b", estado: "pendiente" });
        actualizarReporte({ id: "a", estado: "aprobado" });
        expect(buscarReporte("a").estado).toBe("aprobado");
        expect(buscarReporte("b").estado).toBe("pendiente");
    });

    test("Las notificaciones se separan por usuario", () => {
        agregarNotificacion("ana@test.com", "Para Ana");
        agregarNotificacion("luis@test.com", "Para Luis");
        expect(obtenerNotificaciones("ana@test.com")).toHaveLength(1);
        expect(obtenerNotificaciones("ana@test.com")[0].mensaje).toBe("Para Ana");
    });

    test("Solo las cuentas predefinidas son administradores", () => {
        expect(esAdmin("admin@gmail.com")).toBe(true);
        expect(esAdmin("admin_falso@correo.com")).toBe(false);
        expect(esAdmin(null)).toBe(false);
    });

    test("Sembrar el administrador crea la cuenta y permite iniciar sesión", () => {
        sembrarAdmin();
        expect(validarLogin("admin@gmail.com", "123")).toBe("admin");
    });

    test("Sembrar el administrador no sobrescribe una contraseña existente", () => {
        localStorage.setItem("admin@gmail.com", "otra");
        sembrarAdmin();
        expect(localStorage.getItem("admin@gmail.com")).toBe("otra");
    });
});

describe("Pruebas unitarias de la vista de reportes", () => {
    beforeEach(() => {
        document.body.innerHTML = `<div id="lista"></div>`;
    });

    test("Sin reportes se muestra el texto indicado", () => {
        const lista = document.getElementById("lista");
        renderReportes(lista, [], "Aún no hay reportes publicados.");
        expect(lista.textContent).toBe("Aún no hay reportes publicados.");
    });

    test("Se muestra una tarjeta por reporte", () => {
        const lista = document.getElementById("lista");
        const r = { titulo: "Hueco", categoria: "Infraestructura", ubicacion: "4.5,-75.6", descripcion: "Grande", fecha: new Date().toISOString(), estado: "aprobado" };
        renderReportes(lista, [r, r], "vacío");
        expect(lista.querySelectorAll(".reporte")).toHaveLength(2);
    });

    test("El contenido del reporte no se interpreta como HTML", () => {
        const lista = document.getElementById("lista");
        const r = { titulo: "<b>negrita</b>", categoria: "x", ubicacion: "y", descripcion: "<img src=x>", fecha: new Date().toISOString(), estado: "aprobado" };
        renderReportes(lista, [r], "vacío");
        expect(lista.querySelector("b")).toBeNull();
        expect(lista.querySelector("img")).toBeNull();
    });
});
