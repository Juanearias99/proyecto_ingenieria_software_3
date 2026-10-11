import { validarLogin } from "../script.js";

describe("Pruebas unitarias de login con localStorage", () => {
    beforeEach(() => {
        localStorage.clear();
        localStorage.setItem("usuario@gmail.com", "123");
        localStorage.setItem("admin@gmail.com", "123");
        document.body.innerHTML = `<p id="mensaje"></p>`;
    });

    test("Login exitoso como cliente", () => {
        expect(validarLogin("usuario@gmail.com", "123")).toBe("cliente");
    });

    test("Login exitoso como admin", () => {
        expect(validarLogin("admin@gmail.com", "123")).toBe("admin");
    });

    test("Login fallido con contraseña incorrecta", () => {
        expect(validarLogin("usuario@gmail.com", "wrong")).toBe(false);
    });

    test("Login fallido con usuario inexistente", () => {
        expect(validarLogin("otro@gmail.com", "123")).toBe(false);
    });
});

describe("Pruebas unitarias de login – roles y casos límite", () => {
    beforeEach(() => {
        localStorage.clear();
        localStorage.setItem("usuario@gmail.com", "123");
        localStorage.setItem("admin_falso@correo.com", "123");
    });

    test("Un correo que solo contiene la palabra admin no obtiene rol de administrador", () => {
        expect(validarLogin("admin_falso@correo.com", "123")).toBe("cliente");
    });

    test("Login fallido con contraseña vacía", () => {
        expect(validarLogin("usuario@gmail.com", "")).toBe(false);
    });
});
