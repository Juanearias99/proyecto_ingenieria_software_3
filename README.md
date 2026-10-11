# Plataforma de reportes comunitarios

## Ejecutar las pruebas unitarias
    npm install
    npm test

## Abrir la aplicación
Los scripts usan módulos ES, por lo que hay que servir la carpeta con un servidor local
(no funciona abriendo los archivos con file://):

    npx serve .          # o: python -m http.server 8000

Abrir `index.html`. Usa siempre la misma dirección (por ejemplo `http://localhost:3000`).

## Cuentas de prueba
- Administrador (único, predefinido): `admin@gmail.com` / `123`
- Cliente: registrarse desde `registro.html`
- Para cambiar de usuario, vuelve a `index.html` e inicia sesión con la otra cuenta.

## Flujo principal
1. El cliente crea un reporte (`reporte.html`): queda *pendiente*, el cliente recibe una notificación
   y el administrador recibe un aviso de reporte nuevo.
2. El administrador revisa el reporte en el panel de moderación y lo aprueba o rechaza.
3. Los reportes aprobados aparecen en "Reportes de la comunidad"; el autor recibe una notificación.

## Gestión de la cuenta (cliente y administrador)
Desde **Perfil** se pueden editar nombre, ciudad y dirección, cambiar la contraseña y eliminar la cuenta.
Si el administrador elimina su cuenta, no se recrea sola: para volver a tenerla hay que registrar
de nuevo `admin@gmail.com`.
