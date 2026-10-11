import { registrarUsuario } from "../registro.js";

describe("Pruebas de Registro", () => {
    beforeEach(() => {
        localStorage.clear();
    });

    test("Registro exitoso con datos válidos", () => {
        expect(registrarUsuario("Juan", "juan@test.com", "1234")).toBe("Registro exitoso");
    });

    test("Registro fallido con datos incompletos", () => {
        expect(registrarUsuario("", "juan@test.com", "1234")).toBe("Datos incompletos");
    });

    test("Registro duplicado", () => {
        registrarUsuario("Juan", "juan@test.com", "1234");
        expect(registrarUsuario("Juan", "juan@test.com", "1234")).toBe("Usuario ya existe");
    });
});

describe("Pruebas de Registro – datos de perfil y validaciones", () => {
    beforeEach(() => {
        localStorage.clear();
    });

    test("Registro fallido sin correo", () => {
        expect(registrarUsuario("Juan", "", "1234")).toBe("Datos incompletos");
    });

    test("Registro fallido sin contraseña", () => {
        expect(registrarUsuario("Juan", "juan@test.com", "")).toBe("Datos incompletos");
    });

    test("Un registro incompleto no guarda nada", () => {
        registrarUsuario("", "juan@test.com", "1234");
        expect(localStorage.length).toBe(0);
    });

    test("El registro guarda nombre, ciudad y dirección en el perfil", () => {
        registrarUsuario("Juan", "juan@test.com", "1234", "Armenia", "Calle 1");
        expect(JSON.parse(localStorage.getItem("app:perfil:juan@test.com")))
            .toMatchObject({ nombre: "Juan", ciudad: "Armenia", direccion: "Calle 1" });
    });
});
