import { cargarPerfil, guardarPerfil, eliminarCuenta, cambiarPassword } from "../perfil.js";
import { registrarUsuario } from "../registro.js";
import { validarLogin } from "../script.js";
import { agregarNotificacion, obtenerNotificaciones, setUsuarioActivo, getUsuarioActivo, sembrarAdmin } from "../storage.js";

describe("Pruebas unitarias de perfil", () => {
    beforeEach(() => {
        localStorage.clear();
    });

    test("Un usuario sin perfil guardado recibe datos vacíos", () => {
        expect(cargarPerfil("ana@test.com")).toMatchObject({ nombre: "", ciudad: "", direccion: "" });
    });

    test("Guardar el perfil lo persiste", () => {
        expect(guardarPerfil("ana@test.com", { nombre: "Ana", ciudad: "Armenia", direccion: "Calle 1" }))
            .toBe("Perfil actualizado correctamente ✅");
        expect(cargarPerfil("ana@test.com")).toMatchObject({ nombre: "Ana", ciudad: "Armenia" });
    });

    test("Guardar el perfil sin sesión devuelve error", () => {
        expect(guardarPerfil("", { nombre: "Ana" })).toBe("Error: sin sesión activa");
    });

    test("Eliminar la cuenta borra credencial, perfil, notificaciones y sesión", () => {
        localStorage.setItem("ana@test.com", "1234");
        setUsuarioActivo("ana@test.com");
        guardarPerfil("ana@test.com", { nombre: "Ana" });
        agregarNotificacion("ana@test.com", "Hola");

        expect(eliminarCuenta("ana@test.com")).toBe("Cuenta eliminada ❌");
        expect(validarLogin("ana@test.com", "1234")).toBe(false);
        expect(cargarPerfil("ana@test.com").nombre).toBe("");
        expect(obtenerNotificaciones("ana@test.com")).toHaveLength(0);
        expect(getUsuarioActivo()).toBeNull();
    });

    test("Eliminar la cuenta sin sesión devuelve error", () => {
        expect(eliminarCuenta("")).toBe("Error: sin sesión activa");
    });
});

describe("Pruebas unitarias de perfil – contraseña y cuenta de administrador", () => {
    beforeEach(() => {
        localStorage.clear();
    });

    test("Cambiar la contraseña actualiza la credencial", () => {
        localStorage.setItem("ana@test.com", "1234");
        expect(cambiarPassword("ana@test.com", "nueva99")).toBe("Contraseña actualizada correctamente ✅");
        expect(validarLogin("ana@test.com", "nueva99")).toBe("cliente");
        expect(validarLogin("ana@test.com", "1234")).toBe(false);
    });

    test("Una contraseña vacía no cambia la credencial", () => {
        localStorage.setItem("ana@test.com", "1234");
        expect(cambiarPassword("ana@test.com", "   ")).toBe("Error: contraseña vacía");
        expect(validarLogin("ana@test.com", "1234")).toBe("cliente");
    });

    test("Cambiar la contraseña sin sesión devuelve error", () => {
        expect(cambiarPassword("", "nueva99")).toBe("Error: sin sesión activa");
    });

    test("El administrador puede editar su perfil y cambiar su contraseña", () => {
        sembrarAdmin();
        guardarPerfil("admin@gmail.com", { nombre: "Admin", ciudad: "Pereira", direccion: "Sede" });
        cambiarPassword("admin@gmail.com", "otraClave");
        expect(cargarPerfil("admin@gmail.com").ciudad).toBe("Pereira");
        expect(validarLogin("admin@gmail.com", "otraClave")).toBe("admin");
    });

    test("El administrador puede eliminar su cuenta y no se recrea sola", () => {
        sembrarAdmin();
        expect(eliminarCuenta("admin@gmail.com")).toBe("Cuenta eliminada ❌");
        expect(validarLogin("admin@gmail.com", "123")).toBe(false);
        sembrarAdmin();
        expect(localStorage.getItem("admin@gmail.com")).toBeNull();
    });

    test("Tras eliminarla, el administrador puede volver a registrar su cuenta", () => {
        sembrarAdmin();
        eliminarCuenta("admin@gmail.com");
        expect(registrarUsuario("Admin", "admin@gmail.com", "nueva1")).toBe("Registro exitoso");
        expect(validarLogin("admin@gmail.com", "nueva1")).toBe("admin");
        // la protección se reactiva: si falta la cuenta, se vuelve a crear
        localStorage.removeItem("admin@gmail.com");
        sembrarAdmin();
        expect(validarLogin("admin@gmail.com", "123")).toBe("admin");
    });
});
