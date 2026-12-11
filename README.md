# FLUX Logistic

Plataforma web de optimización logística de última milla con enfoque para pymes en Colombia (Bogotá, Medellín y Cali). Proyecto formativo de **Análisis y Desarrollo de Software (ADSO) — SENA**.

## Tecnologías

- **Frontend:** React 19, React Router, Vite, HTML5 semántico, CSS3 moderno (Grid, Flexbox, variables CSS).
- **Backend:** Node.js, Express 5, API REST con persistencia en archivo JSON local (`src/server/data/db.json`), hashing de contraseñas con `crypto.scryptSync` y sesiones mediante cookies `httpOnly` firmadas.
- **Activos optimizados:** Imágenes comprimidas en formato `.webp` e íconos SVG inline.

## Instalación y ejecución

1. Instalar dependencias:
   ```bash
   npm install
   ```

2. Ejecutar en modo desarrollo (Frontend React + Backend Express):
   ```bash
   npm run dev
   ```
   - Frontend: `http://localhost:5173`
   - API Backend: `http://localhost:3000`

3. Compilar y ejecutar en modo producción:
   ```bash
   npm run build
   npm start
   ```
   - Aplicación completa: `http://localhost:3000`

## Recorridos del prototipo

- `/` presenta la propuesta comercial y el flujo de última milla.
- `/prototipo` abre la consola de demostración por rol: administrador, coordinador,
  conductor y cliente.
- `/arquitectura` expone el análisis de requisitos, alcance MVP, flujo de datos,
  decisiones de arquitectura y criterios de validación.

La consola usa datos de ejemplo en memoria del navegador; sus filtros y cambios de
estado no se persisten. La sugerencia de ruta usa vecino más próximo sobre
coordenadas de muestra: no es navegación vial ni optimización de producción. El API
Express sí demuestra contratos REST para autenticación, contacto y operación, con
persistencia local en JSON para desarrollo. No usar la base de datos ni las
credenciales demo para información real.

## Dirección de arquitectura

Para validar la experiencia se conserva el monolito modular React + Express actual.
En una evolución del MVP, PostgreSQL sería la fuente canónica para datos operativos
normalizados; Firebase podría añadirse de forma acotada para autenticación gestionada
o telemetría de alta frecuencia. No se recomienda duplicar los estados transaccionales
de los envíos en ambas bases.

La arquitectura y sus decisiones se explican en `/arquitectura`. Se elaboraron a
partir del modelo relacional y `BD_FLUX.sql`, el diseño de colecciones Firestore, el
mapa de navegación, la maqueta móvil, el Lean Canvas, el plan de negocio, la propuesta
de investigación y la selección de herramientas de prototipado. Las cifras de
investigación publicadas en esos documentos requieren validar sus datos de origen
antes de presentarse como resultados comprobados.

## Calidad y optimización web

La checklist de diseño adaptable, formularios, estados UX, SEO, activos y rendimiento,
junto con los criterios de aceptación y el plan priorizado, está en
[docs/WEB_DEVELOPMENT_CHECKLIST.md](./docs/WEB_DEVELOPMENT_CHECKLIST.md).
La validación local disponible es `npm run build` y `git diff --check`; el proyecto
aún no declara un runner automatizado de pruebas.

## Credenciales demo

- **Usuario:** `admin`
- **Contraseña:** `1234` (solo demostración local)
