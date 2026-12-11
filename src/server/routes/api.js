import crypto from 'node:crypto';
import { Router } from 'express';
import { hashPassword, readDb, updateDb, verifyPassword } from '../data/store.js';

const router = Router();

const SESSION_COOKIE = 'flux_session';
const SESSION_SECRET = process.env.FLUX_SESSION_SECRET || 'flux-adso-sena-2026-dev-secret';
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_REGEX = /^\d{7,15}$/;
const PLATE_REGEX = /^[A-Z]{3}-\d{3}$/;
const VEHICULOS_VALIDOS = new Set(['1-3', '4-10', '11+']);
const ROLES_VALIDOS = new Set(['admin', 'conductor']);

function cleanText(value, maxLen = 200) {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function signSession(user) {
  const payload = {
    id: user.id,
    usuario: user.usuario,
    email: user.email,
    nombre: user.nombre,
    empresa: user.empresa,
    rol: user.rol,
    exp: Date.now() + 1000 * 60 * 60 * 12,
  };
  const encoded = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const signature = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${signature}`;
}

function parseCookies(cookieHeader = '') {
  const cookies = {};
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx > 0) {
      const key = part.slice(0, idx).trim();
      const val = part.slice(idx + 1).trim();
      cookies[key] = decodeURIComponent(val);
    }
  }
  return cookies;
}

function verifySession(req) {
  const cookies = parseCookies(req.headers.cookie);
  const token = cookies[SESSION_COOKIE];
  if (!token || !token.includes('.')) return null;

  const [encoded, signature] = token.split('.');
  const expected = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encoded)
    .digest('base64url');

  const sigBuf = Buffer.from(signature);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }

  try {
    const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf-8'));
    if (!payload.exp || payload.exp < Date.now()) return null;
    return payload;
  } catch {
    return null;
  }
}

function setSessionCookie(res, token) {
  res.cookie(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 1000 * 60 * 60 * 12,
  });
}

function requireAuth(req, res, next) {
  const session = verifySession(req);
  if (!session) {
    return res.status(401).json({
      ok: false,
      error: 'Tu sesión expiró o no has iniciado sesión. Ingresa para continuar.',
    });
  }
  req.user = session;
  return next();
}

router.get('/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'FLUX Logistic API',
    timestamp: new Date().toISOString(),
  });
});

// ==================== CONTACTO ====================
router.post('/contacto', async (req, res, next) => {
  try {
    const nombre = cleanText(req.body?.nombre, 100);
    const empresa = cleanText(req.body?.empresa, 120);
    const email = cleanText(req.body?.email, 120).toLowerCase();
    const vehiculos = cleanText(req.body?.vehiculos, 20) || '4-10';
    const mensaje = cleanText(req.body?.mensaje, 1000);

    const fields = {};
    if (nombre.length < 2) fields.nombre = 'Ingresa tu nombre completo (mínimo 2 caracteres).';
    if (empresa.length < 2) fields.empresa = 'Ingresa el nombre de tu empresa o pyme.';
    if (!EMAIL_REGEX.test(email)) fields.email = 'Ingresa un correo electrónico válido.';
    if (!VEHICULOS_VALIDOS.has(vehiculos)) fields.vehiculos = 'Selecciona un rango válido de vehículos.';
    if (mensaje && mensaje.length < 5) fields.mensaje = 'Si escribes un mensaje, usa al menos 5 caracteres.';

    if (Object.keys(fields).length > 0) {
      return res.status(400).json({
        ok: false,
        error: 'Revisa los campos marcados antes de enviar la solicitud.',
        fields,
      });
    }

    const nuevoContacto = await updateDb((db) => {
      const registro = {
        id: (db.contactos.at(-1)?.id || 0) + 1,
        nombre,
        empresa,
        email,
        vehiculos,
        mensaje: mensaje || 'Solicitud de asesoría comercial',
        creadoEn: new Date().toISOString(),
      };
      db.contactos.push(registro);
      return registro;
    });

    return res.status(201).json({
      ok: true,
      message: `¡Gracias, ${nombre}! Un asesor de FLUX Logistic contactará pronto a ${empresa}.`,
      contactoId: nuevoContacto.id,
    });
  } catch (error) {
    return next(error);
  }
});

// ==================== AUTENTICACIÓN ====================
router.get('/auth/me', (req, res) => {
  const session = verifySession(req);
  if (!session) {
    return res.status(200).json({ ok: true, authenticated: false, user: null });
  }
  return res.json({
    ok: true,
    authenticated: true,
    user: {
      id: session.id,
      usuario: session.usuario,
      email: session.email,
      nombre: session.nombre,
      empresa: session.empresa,
      rol: session.rol,
    },
  });
});

router.post('/auth/login', async (req, res, next) => {
  try {
    const usuarioInput = cleanText(req.body?.usuario, 120).toLowerCase();
    const contrasena = typeof req.body?.contrasena === 'string' ? req.body.contrasena : '';

    const fields = {};
    if (!usuarioInput) fields.usuario = 'Ingresa tu usuario o correo electrónico.';
    if (!contrasena) fields.contrasena = 'Ingresa tu contraseña.';

    if (Object.keys(fields).length > 0) {
      return res.status(400).json({
        ok: false,
        error: 'Completa tus credenciales para ingresar.',
        fields,
      });
    }

    const db = await readDb();
    const encontrado = db.usuarios.find(
      (u) =>
        u.usuario.toLowerCase() === usuarioInput ||
        u.email.toLowerCase() === usuarioInput
    );

    if (!encontrado || !verifyPassword(contrasena, encontrado.contrasenaHash)) {
      return res.status(401).json({
        ok: false,
        error: 'Usuario o contraseña incorrectos. Prueba con usuario: admin y clave: 1234.',
      });
    }

    const token = signSession(encontrado);
    setSessionCookie(res, token);

    return res.json({
      ok: true,
      message: `Bienvenido de nuevo, ${encontrado.nombre}.`,
      user: {
        id: encontrado.id,
        usuario: encontrado.usuario,
        email: encontrado.email,
        nombre: encontrado.nombre,
        empresa: encontrado.empresa,
        rol: encontrado.rol,
      },
    });
  } catch (error) {
    return next(error);
  }
});

router.post('/auth/registro', async (req, res, next) => {
  try {
    const nombre = cleanText(req.body?.nombre, 100);
    const empresa = cleanText(req.body?.empresa, 120);
    const email = cleanText(req.body?.email, 120).toLowerCase();
    const telefono = cleanText(req.body?.telefono, 20).replace(/\s+/g, '');
    const rol = cleanText(req.body?.rol, 20) || 'admin';
    const vehiculos = cleanText(req.body?.vehiculos, 20) || '4-10';
    const contrasena = typeof req.body?.contrasena === 'string' ? req.body.contrasena : '';
    const contrasenaConfirm =
      typeof req.body?.contrasenaConfirm === 'string' ? req.body.contrasenaConfirm : '';

    const fields = {};
    if (nombre.length < 2) fields.nombre = 'Ingresa tu nombre completo (mínimo 2 caracteres).';
    if (empresa.length < 2) fields.empresa = 'Ingresa el nombre de tu empresa.';
    if (!EMAIL_REGEX.test(email)) fields.email = 'Ingresa un correo electrónico válido.';
    if (!PHONE_REGEX.test(telefono)) fields.telefono = 'Ingresa un teléfono válido (7 a 15 dígitos).';
    if (!ROLES_VALIDOS.has(rol)) fields.rol = 'Selecciona un rol válido.';
    if (!VEHICULOS_VALIDOS.has(vehiculos)) fields.vehiculos = 'Selecciona una cantidad de vehículos válida.';
    if (contrasena.length < 6) fields.contrasena = 'La contraseña debe tener al menos 6 caracteres.';
    if (contrasena !== contrasenaConfirm) {
      fields.contrasenaConfirm = 'Las contraseñas no coinciden.';
    }

    if (Object.keys(fields).length > 0) {
      return res.status(400).json({
        ok: false,
        error: 'Corrige los errores del formulario de registro.',
        fields,
      });
    }

    const created = await updateDb((db) => {
      const exists = db.usuarios.some((u) => u.email.toLowerCase() === email);
      if (exists) {
        return null;
      }
      const nuevoUsuario = {
        id: (db.usuarios.at(-1)?.id || 0) + 1,
        usuario: email,
        email,
        contrasenaHash: hashPassword(contrasena),
        nombre,
        empresa,
        telefono,
        rol,
        vehiculos,
        creadoEn: new Date().toISOString(),
      };
      db.usuarios.push(nuevoUsuario);
      return nuevoUsuario;
    });

    if (!created) {
      return res.status(409).json({
        ok: false,
        error: 'Ya existe una cuenta registrada con ese correo electrónico.',
        fields: { email: 'Este correo ya está registrado.' },
      });
    }

    return res.status(201).json({
      ok: true,
      message: `¡Cuenta creada para "${empresa}"! Ahora puedes iniciar sesión con ${email}.`,
    });
  } catch (error) {
    return next(error);
  }
});

router.post('/auth/logout', (_req, res) => {
  res.clearCookie(SESSION_COOKIE, { path: '/' });
  return res.json({ ok: true, message: 'Sesión cerrada correctamente.' });
});

// ==================== PANEL DE RUTAS ====================
router.get('/rutas', requireAuth, async (req, res, next) => {
  try {
    const db = await readDb();
    const estadoFiltro = cleanText(req.query?.estado, 30);
    const busqueda = cleanText(req.query?.q, 60).toLowerCase();

    const rutasFiltradas = db.rutas.filter((ruta) => {
      const coincideEstado = !estadoFiltro || estadoFiltro === 'Todos' || ruta.estado === estadoFiltro;
      const coincideTexto =
        !busqueda ||
        ruta.placa.toLowerCase().includes(busqueda) ||
        ruta.conductor.toLowerCase().includes(busqueda) ||
        ruta.zona.toLowerCase().includes(busqueda);
      return coincideEstado && coincideTexto;
    });

    const totalEntregasHoy = db.rutas.reduce((acc, r) => acc + r.entregados, 0);
    const totalProgramadas = db.rutas.reduce((acc, r) => acc + r.totalEntregas, 0);
    const puntualidad = totalProgramadas > 0 ? Math.min(99, Math.round((totalEntregasHoy / totalProgramadas) * 100)) : 96;

    return res.json({
      ok: true,
      resumen: {
        vehiculosActivos: db.rutas.filter((r) => r.estado === 'En Ruta').length,
        totalVehiculos: db.rutas.length,
        entregasHoy: totalEntregasHoy,
        ahorroEstimado: '-28%',
        puntualidad: `${puntualidad}%`,
      },
      rutas: rutasFiltradas,
    });
  } catch (error) {
    return next(error);
  }
});

router.post('/rutas', requireAuth, async (req, res, next) => {
  try {
    const placa = cleanText(req.body?.placa, 12).toUpperCase();
    const conductor = cleanText(req.body?.conductor, 80);
    const zona = cleanText(req.body?.zona, 80);
    const totalEntregas = Number.parseInt(req.body?.totalEntregas, 10);

    const fields = {};
    if (!PLATE_REGEX.test(placa)) {
      fields.placa = 'Usa el formato colombiano ABC-123 (3 letras, guion, 3 números).';
    }
    if (conductor.length < 3) fields.conductor = 'Ingresa el nombre del conductor.';
    if (zona.length < 3) fields.zona = 'Especifica la ciudad y zona (ej. Bogotá - Centro).';
    if (!Number.isInteger(totalEntregas) || totalEntregas < 1 || totalEntregas > 200) {
      fields.totalEntregas = 'Ingresa una cantidad entre 1 y 200 entregas.';
    }

    if (Object.keys(fields).length > 0) {
      return res.status(400).json({
        ok: false,
        error: 'Revisa los datos del nuevo despacho.',
        fields,
      });
    }

    const nuevaRuta = await updateDb((db) => {
      const ruta = {
        id: (db.rutas.at(-1)?.id || 0) + 1,
        placa,
        conductor,
        zona,
        entregados: 0,
        totalEntregas,
        estado: 'En Ruta',
        actualizadoEn: new Date().toISOString(),
      };
      db.rutas.unshift(ruta);
      return ruta;
    });

    return res.status(201).json({
      ok: true,
      message: `Despacho ${nuevaRuta.placa} asignado a ${nuevaRuta.conductor}.`,
      ruta: nuevaRuta,
    });
  } catch (error) {
    return next(error);
  }
});

router.patch('/rutas/:id', requireAuth, async (req, res, next) => {
  try {
    const rutaId = Number.parseInt(req.params.id, 10);
    if (!Number.isInteger(rutaId)) {
      return res.status(400).json({ ok: false, error: 'Identificador de ruta inválido.' });
    }

    const updated = await updateDb((db) => {
      const ruta = db.rutas.find((r) => r.id === rutaId);
      if (!ruta) return null;

      if (ruta.entregados < ruta.totalEntregas) {
        ruta.entregados = Math.min(ruta.totalEntregas, ruta.entregados + 2);
      }
      ruta.estado = ruta.entregados >= ruta.totalEntregas ? 'Completado' : 'En Ruta';
      ruta.actualizadoEn = new Date().toISOString();
      return ruta;
    });

    if (!updated) {
      return res.status(404).json({ ok: false, error: 'Ruta no encontrada.' });
    }

    return res.json({ ok: true, ruta: updated });
  } catch (error) {
    return next(error);
  }
});

export default router;
