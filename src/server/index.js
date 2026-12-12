import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { initializeDatabase } from './data/database.js';
import apiRouter from './routes/api.js';

const app = express();
const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = join(__dirname, '..', '..');
const DIST_DIR = join(ROOT_DIR, 'dist');
const PUBLIC_DIR = join(ROOT_DIR, 'public');
const PORT = Number.parseInt(process.env.PORT || '3000', 10);

const VALID_SPA_ROUTES = new Set([
  '/',
  '/nosotros',
  '/contacto',
  '/login',
  '/registro',
  '/panel',
]);

app.disable('x-powered-by');
app.use(express.urlencoded({ extended: true }));
app.use(express.json({ limit: '100kb' }));

// Endpoints REST de la plataforma
app.use('/api', apiRouter);

// Cualquier endpoint desconocido bajo /api devuelve JSON 404
app.use('/api', (_req, res) => {
  res.status(404).json({
    ok: false,
    error: 'Recurso de API no encontrado.',
  });
});

// En producción servimos el build optimizado de React (dist)
if (fs.existsSync(DIST_DIR)) {
  app.use(
    express.static(DIST_DIR, {
      maxAge: '7d',
      index: false,
    })
  );
} else {
  app.use(express.static(PUBLIC_DIR));
}

// Fallback SPA: responde 200 en rutas válidas y 404 HTTP real en rutas inexistentes
app.get('/{*path}', (req, res) => {
  const indexHtml = join(DIST_DIR, 'index.html');
  if (!fs.existsSync(indexHtml)) {
    return res.status(200).send(
      'API FLUX Logistic activa en puerto 3000. Ejecuta "npm run dev" para abrir React (Vite) en http://localhost:5173 o "npm run build" para producción.'
    );
  }

  const normalizedPath = req.path !== '/' ? req.path.replace(/\/+$/, '') : '/';
  const statusCode = VALID_SPA_ROUTES.has(normalizedPath) ? 200 : 404;
  return res.status(statusCode).sendFile(indexHtml);
});

// Manejo centralizado de errores (incluye JSON mal formado)
app.use((err, _req, res, _next) => {
  if (err?.type === 'entity.parse.failed') {
    return res.status(400).json({
      ok: false,
      error: 'El formato JSON enviado no es válido.',
    });
  }

  console.error('[FLUX Server Error]', err);
  return res.status(500).json({
    ok: false,
    error: 'Ocurrió un error interno en el servidor. Intenta de nuevo en unos momentos.',
  });
});

try {
  await initializeDatabase();
  app.listen(PORT, () => {
    console.log(`Servidor FLUX Logistic conectado a MySQL en http://localhost:${PORT}`);
  });
} catch (error) {
  console.error(`[FLUX Startup] No se pudo iniciar: ${error.message}`);
  process.exitCode = 1;
}
