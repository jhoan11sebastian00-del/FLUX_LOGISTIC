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

## Credenciales demo

- **Usuario:** `admin`
- **Contraseña:** `1234`
