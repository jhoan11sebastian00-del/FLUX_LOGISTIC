# FLUX Logistic

Plataforma web de optimización logística de última milla con enfoque para pymes en Colombia (Bogotá, Medellín y Cali). Proyecto formativo de **Análisis y Desarrollo de Software (ADSO) — SENA**.

## Tecnologías

- **Frontend:** React 19, React Router, Vite, HTML5 semántico, CSS3 moderno (Grid, Flexbox, variables CSS).
- **Backend:** Node.js, Express 5, API REST conectada a MySQL 8 mediante `mysql2`, hashing de contraseñas con `crypto.scryptSync` y sesiones mediante cookies `httpOnly` firmadas.
- **Activos optimizados:** Imágenes comprimidas en formato `.webp` e íconos SVG inline.

## Configuración y ejecución

1. Instalar dependencias:
   ```bash
   npm install
   ```

2. Copiar `.env.example` a `.env` y completar `DB_USER`, `DB_PASSWORD` y
   `FLUX_SESSION_SECRET`. La base `flux_logistic` debe tener cargado el esquema
   local `BD_FLUX.sql`; el servidor valida y aplica únicamente ampliaciones no
   destructivas al arrancar.

3. Ejecutar en modo desarrollo (Frontend React + Backend Express):
   ```bash
   npm run dev
   ```
   - Frontend: `http://localhost:5173`
   - API Backend: `http://localhost:3000`

4. Compilar y ejecutar en modo producción:
   ```bash
   npm run build
   npm start
   ```
   - Aplicación completa: `http://localhost:3000`

## Despliegue en Render

El archivo `render.yaml` configura el servicio web y el comando de ejecución.

1. Crear una base de datos MySQL externa y obtener su host, puerto, nombre,
   usuario y contraseña.
2. Importar `BD_FLUX.sql` en la base externa. El script crea `flux_logistic`
   si no existe.
3. Crear el Web Service en Render desde este repositorio.
4. Configurar estas variables de entorno en Render:
   - `DB_HOST`
   - `DB_PORT`
   - `DB_NAME=flux_logistic`
   - `DB_USER`
   - `DB_PASSWORD`
   - `FLUX_SESSION_SECRET` con una cadena aleatoria de al menos 32 caracteres
   - `NODE_ENV=production`
5. Render ejecutará `npm run build` y luego `npm start`.


## Páginas y paneles

- `/` presenta la propuesta comercial y el flujo de última milla.
- `/nosotros` y `/contacto` contienen información pública y el formulario comercial.
- `/panel` requiere sesión y abre el panel correspondiente al rol guardado en MySQL:
  administrador, coordinador, conductor o cliente.

Los envíos, paquetes, usuarios, rutas, flota, contactos y eventos de seguimiento
se leen y persisten en MySQL. No hay persistencia JSON como respaldo: si la conexión
a la base falla, el servidor no inicia.

## Calidad web

La checklist de diseño adaptable, formularios, estados UX, SEO, activos y rendimiento,
junto con los criterios de aceptación y el plan priorizado, está en
[docs/WEB_DEVELOPMENT_CHECKLIST.md](./docs/WEB_DEVELOPMENT_CHECKLIST.md).
La descripcion tecnica de construccion, decisiones y arquitectura esta en
[docs/CONSTRUCCION_TECNICAS_ARQUITECTURA.md](./docs/CONSTRUCCION_TECNICAS_ARQUITECTURA.md).
La validación local disponible es `npm run build` y `git diff --check`; el proyecto
aún no declara un runner automatizado de pruebas.

## Acceso local opcional

- Las cuentas con hashes de contraseña de marcador de posición del SQL pueden
  habilitarse localmente al configurar `FLUX_DEMO_CREDENTIALS=true` y
  `FLUX_DEMO_PASSWORD` en `.env`. Esta opción está desactivada en producción.
- También puedes crear cuentas públicas con rol de cliente, coordinador o conductor.
  La creación de cuentas de administrador no está disponible en el registro público.
