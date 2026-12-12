import crypto from 'node:crypto';
import { Router } from 'express';
import { findUserById, readDb, updateDb } from '../data/store.js';
import { hashPassword, verifyPassword } from '../data/password.js';

const router = Router();

const SESSION_COOKIE = 'flux_session';
const SESSION_SECRET = process.env.FLUX_SESSION_SECRET;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_REGEX = /^\d{7,15}$/;
const VEHICULOS_VALIDOS = new Set(['1-3', '4-10', '11+']);
const ROLES_REGISTRO = new Set(['cliente', 'coordinador', 'conductor']);

function cleanText(value, maxLen = 200) {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function exceedsMaxLength(value, maxLength) {
  return typeof value === 'string' && value.trim().length > maxLength;
}

function positiveId(value, defaultValue = null) {
  if (value === undefined || value === null || value === '') return defaultValue;
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : NaN;
}

function getRolInfo(db, idRol) {
  return db.roles.find((r) => r.id_rol === idRol) || { id_rol: 4, nombre_rol: 'cliente', descripcion: '' };
}

function serializeUser(db, user) {
  const rolObj = getRolInfo(db, user.id_rol);
  return {
    id_usuario: user.id_usuario,
    usuario: user.usuario,
    nombre: `${user.nombre} ${user.apellido}`.trim(),
    email: user.correo,
    empresa: user.empresa || 'FLUX Logistic Pyme',
    rol: rolObj.nombre_rol,
    id_rol: rolObj.id_rol,
  };
}

function signSession(userPayload) {
  const payload = {
    ...userPayload,
    exp: Date.now() + 1000 * 60 * 60 * 12,
  };
  const encoded = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const signature = crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest('base64url');
  return `${encoded}.${signature}`;
}

function parseCookies(cookieHeader = '') {
  const cookies = {};
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx > 0) {
      cookies[part.slice(0, idx).trim()] = decodeURIComponent(part.slice(idx + 1).trim());
    }
  }
  return cookies;
}

function verifySession(req) {
  const token = parseCookies(req.headers.cookie)[SESSION_COOKIE];
  if (!token || !token.includes('.')) return null;

  const [encoded, signature] = token.split('.');
  const expected = crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest('base64url');
  const sigBuf = Buffer.from(signature);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) return null;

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
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 1000 * 60 * 60 * 12,
  });
}

async function requireAuth(req, res, next) {
  const session = verifySession(req);
  if (!session) {
    return res.status(401).json({
      ok: false,
      error: 'Tu sesión expiró o no has iniciado sesión. Ingresa para continuar.',
    });
  }

  try {
    const user = await findUserById(session.id_usuario);
    if (!user || !user.activo) {
      res.clearCookie(SESSION_COOKIE, { path: '/' });
      return res.status(401).json({
        ok: false,
        error: 'La cuenta ya no está activa. Inicia sesión con una cuenta habilitada.',
      });
    }

    req.user = serializeUser(
      { roles: [{ id_rol: user.id_rol, nombre_rol: user.nombre_rol }] },
      user
    );
    return next();
  } catch (error) {
    return next(error);
  }
}

function requireRoles(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.user?.rol)) {
      return res.status(403).json({
        ok: false,
        error: 'Tu rol no tiene permiso para realizar esta operación.',
      });
    }
    return next();
  };
}

function getVisibleEnvios(db, user) {
  if (user.id_rol === 1) return db.envios;
  if (user.id_rol === 2) {
    return db.envios.filter((envio) => envio.id_coordinador === user.id_usuario);
  }
  if (user.id_rol === 3) {
    const assignedVehicles = new Set(
      db.vehiculos
        .filter((vehicle) => vehicle.id_conductor === user.id_usuario)
        .map((vehicle) => vehicle.id_vehiculo)
    );
    return db.envios.filter((envio) => assignedVehicles.has(envio.id_vehiculo));
  }
  if (user.id_rol === 4) {
    return db.envios.filter((envio) => envio.id_cliente === user.id_usuario);
  }
  return [];
}

/**
 * Fórmula de Haversine para calcular distancia geodésica en kilómetros entre dos coordenadas.
 */
function haversineKm(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function enrichEnvios(db) {
  return db.envios.map((envio) => {
    const cliente = db.usuarios.find((u) => u.id_usuario === envio.id_cliente);
    const coordinador = db.usuarios.find((u) => u.id_usuario === envio.id_coordinador);
    const vehiculo = db.vehiculos.find((v) => v.id_vehiculo === envio.id_vehiculo);
    const conductor = vehiculo ? db.usuarios.find((u) => u.id_usuario === vehiculo.id_conductor) : null;
    const ruta = db.rutas.find((r) => r.id_ruta === envio.id_ruta);
    const paquetes = db.paquetes
      .filter((p) => p.id_envio === envio.id_envio)
      .map((p) => ({
        ...p,
        categoria: db.categorias.find((c) => c.id_categoria === p.id_categoria)?.nombre || 'General',
      }));
    const eventos = db.seguimiento
      .filter((s) => s.id_envio === envio.id_envio)
      .sort((a, b) => a.fecha_hora.localeCompare(b.fecha_hora));

    return {
      ...envio,
      clienteNombre: cliente ? `${cliente.nombre} ${cliente.apellido}` : 'Cliente',
      coordinadorNombre: coordinador ? `${coordinador.nombre} ${coordinador.apellido}` : 'Sin asignar',
      vehiculoPlaca: vehiculo?.placa || 'Sin asignar',
      vehiculoDetalle: vehiculo ? `${vehiculo.marca} ${vehiculo.modelo}` : 'Por asignar',
      conductorNombre: conductor ? `${conductor.nombre} ${conductor.apellido}` : 'Pendiente',
      rutaNombre: ruta?.nombre_ruta || 'Ruta personalizada',
      distanciaKm: ruta?.distancia_km || 0,
      paquetes,
      eventos,
    };
  });
}

router.get('/health', (_req, res) => {
  res.json({ ok: true, service: 'FLUX Logistic API', schema: 'BD_FLUX', timestamp: new Date().toISOString() });
});

// ==================== RASTREO PÚBLICO DE GUÍA ====================
router.get('/tracking/:codigo', requireAuth, async (req, res, next) => {
  try {
    const codigo = cleanText(req.params.codigo, 30).toUpperCase();
    const db = await readDb();
    const enriquecidos = enrichEnvios({
      ...db,
      envios: getVisibleEnvios(db, req.user),
    });
    const envio = enriquecidos.find((e) => e.codigo_envio.toUpperCase() === codigo);

    if (!envio) {
      return res.status(404).json({
        ok: false,
        error: 'No encontramos esa guía entre los envíos disponibles para tu cuenta.',
      });
    }

    return res.json({ ok: true, envio });
  } catch (error) {
    return next(error);
  }
});

// ==================== CONTACTO COMERCIAL ====================
router.post('/contacto', async (req, res, next) => {
  try {
    const nombre = cleanText(req.body?.nombre, 100);
    const empresa = cleanText(req.body?.empresa, 120);
    const email = cleanText(req.body?.email, 120).toLowerCase();
    const vehiculos = cleanText(req.body?.vehiculos, 20) || '4-10';
    const mensaje = cleanText(req.body?.mensaje, 1000);
    const aceptaTratamiento = req.body?.aceptaTratamiento === true;

    const fields = {};
    if (nombre.length < 2 || exceedsMaxLength(req.body?.nombre, 100)) {
      fields.nombre = 'Ingresa tu nombre completo (de 2 a 100 caracteres).';
    }
    if (empresa.length < 2 || exceedsMaxLength(req.body?.empresa, 120)) {
      fields.empresa = 'Ingresa el nombre de tu empresa (de 2 a 120 caracteres).';
    }
    if (exceedsMaxLength(req.body?.email, 120) || !EMAIL_REGEX.test(email)) {
      fields.email = 'Ingresa un correo válido (máximo 120 caracteres).';
    }
    if (!VEHICULOS_VALIDOS.has(vehiculos)) fields.vehiculos = 'Selecciona un rango válido de vehículos.';
    if (mensaje && mensaje.length < 5) fields.mensaje = 'Si escribes un mensaje, usa al menos 5 caracteres.';
    if (exceedsMaxLength(req.body?.mensaje, 1000)) fields.mensaje = 'El mensaje no puede superar 1000 caracteres.';
    if (req.body?.mensaje != null && typeof req.body.mensaje !== 'string') {
      fields.mensaje = 'El mensaje debe ser texto.';
    }
    if (!aceptaTratamiento) fields.aceptaTratamiento = 'Debes autorizar el tratamiento de tus datos personales.';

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
        aceptaTratamiento,
        consentimientoFecha: new Date().toISOString(),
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

// ==================== AUTENTICACIÓN (CON ROLES BD_FLUX) ====================
router.get('/auth/me', async (req, res, next) => {
  const session = verifySession(req);
  if (!session) {
    return res.status(200).json({ ok: true, authenticated: false, user: null });
  }
  try {
    const user = await findUserById(session.id_usuario);
    if (!user || !user.activo) {
      res.clearCookie(SESSION_COOKIE, { path: '/' });
      return res.status(200).json({ ok: true, authenticated: false, user: null });
    }

    const userPayload = serializeUser(
      { roles: [{ id_rol: user.id_rol, nombre_rol: user.nombre_rol }] },
      user
    );
    return res.json({ ok: true, authenticated: true, user: userPayload });
  } catch (error) {
    return next(error);
  }
});

router.post('/auth/login', async (req, res, next) => {
  try {
    const usuarioInput = cleanText(req.body?.usuario, 120).toLowerCase();
    const contrasena = typeof req.body?.contrasena === 'string' ? req.body.contrasena : '';

    const fields = {};
    if (!usuarioInput || exceedsMaxLength(req.body?.usuario, 120)) {
      fields.usuario = 'Ingresa tu usuario o correo (máximo 120 caracteres).';
    }
    if (!contrasena || contrasena.length > 128) {
      fields.contrasena = 'Ingresa tu contraseña (máximo 128 caracteres).';
    }

    if (Object.keys(fields).length > 0) {
      return res.status(400).json({ ok: false, error: 'Completa tus credenciales para ingresar.', fields });
    }

    const db = await readDb();
    const encontrado = db.usuarios.find(
      (u) => u.usuario.toLowerCase() === usuarioInput || u.correo.toLowerCase() === usuarioInput
    );

    if (!encontrado || !encontrado.activo || !verifyPassword(contrasena, encontrado.contrasenaHash)) {
      return res.status(401).json({
        ok: false,
        error: 'Correo, contraseña o estado de la cuenta no permiten iniciar sesión.',
      });
    }

    const userPayload = serializeUser(db, encontrado);
    const token = signSession(userPayload);
    setSessionCookie(res, token);

    return res.json({
      ok: true,
      message: `Bienvenido, ${userPayload.nombre}.`,
      user: userPayload,
    });
  } catch (error) {
    return next(error);
  }
});

router.post('/auth/registro', async (req, res, next) => {
  try {
    const nombreCompleto = cleanText(req.body?.nombre, 100);
    const empresa = cleanText(req.body?.empresa, 120);
    const email = cleanText(req.body?.email, 120).toLowerCase();
    const telefono = cleanText(req.body?.telefono, 20).replace(/\s+/g, '');
    const rolSolicitado = cleanText(req.body?.rol, 30) || 'coordinador';
    const vehiculos = cleanText(req.body?.vehiculos, 20) || '4-10';
    const contrasena = typeof req.body?.contrasena === 'string' ? req.body.contrasena : '';
    const contrasenaConfirm =
      typeof req.body?.contrasenaConfirm === 'string' ? req.body.contrasenaConfirm : '';
    const terminos = req.body?.terminos === true;

    const fields = {};
    if (nombreCompleto.length < 2 || exceedsMaxLength(req.body?.nombre, 100)) {
      fields.nombre = 'Ingresa tu nombre completo (de 2 a 100 caracteres).';
    }
    if (empresa.length < 2 || exceedsMaxLength(req.body?.empresa, 120)) {
      fields.empresa = 'Ingresa el nombre de tu empresa (de 2 a 120 caracteres).';
    }
    if (exceedsMaxLength(req.body?.email, 120) || !EMAIL_REGEX.test(email)) {
      fields.email = 'Ingresa un correo válido (máximo 120 caracteres).';
    }
    if (!PHONE_REGEX.test(telefono) || exceedsMaxLength(req.body?.telefono, 20)) {
      fields.telefono = 'Ingresa un teléfono válido (7 a 15 dígitos).';
    }
    if (!VEHICULOS_VALIDOS.has(vehiculos)) fields.vehiculos = 'Selecciona una cantidad válida.';
    if (!ROLES_REGISTRO.has(rolSolicitado)) fields.rol = 'Selecciona un rol público válido.';
    if (contrasena.length < 8 || contrasena.length > 128) {
      fields.contrasena = 'La contraseña debe tener entre 8 y 128 caracteres.';
    }
    if (contrasenaConfirm.length > 128) fields.contrasenaConfirm = 'La contraseña no puede superar 128 caracteres.';
    if (contrasena !== contrasenaConfirm) fields.contrasenaConfirm = 'Las contraseñas no coinciden.';
    if (!terminos) fields.terminos = 'Debes aceptar los términos y el tratamiento de datos (Ley 1581).';

    if (Object.keys(fields).length > 0) {
      return res.status(400).json({ ok: false, error: 'Corrige los errores del formulario de registro.', fields });
    }

    const [primerNombre, ...restoApellido] = nombreCompleto.split(/\s+/);

    const created = await updateDb((db) => {
      if (db.usuarios.some((u) => u.correo.toLowerCase() === email)) {
        return null;
      }
      const rolObj = db.roles.find((r) => r.nombre_rol === rolSolicitado);
      if (!rolObj) {
        throw new Error(`El rol "${rolSolicitado}" no está configurado en la base de datos.`);
      }

      const nuevo = {
        id_usuario: (db.usuarios.at(-1)?.id_usuario || 0) + 1,
        usuario: email.split('@')[0],
        nombre: primerNombre,
        apellido: restoApellido.join(' ') || 'Pyme',
        correo: email,
        telefono,
        empresa,
        vehiculos,
        contrasenaHash: hashPassword(contrasena),
        aceptaTratamiento: true,
        consentimientoFecha: new Date().toISOString(),
        id_rol: rolObj.id_rol,
        activo: 1,
      };
      db.usuarios.push(nuevo);
      return nuevo;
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
      message: `¡Cuenta creada para "${empresa}"! Ya puedes ingresar con ${email}.`,
    });
  } catch (error) {
    return next(error);
  }
});

router.post('/auth/logout', (_req, res) => {
  res.clearCookie(SESSION_COOKIE, { path: '/' });
  return res.json({ ok: true, message: 'Sesión cerrada correctamente.' });
});

// ==================== DASHBOARD & PREDICCIÓN IA (INICIO) ====================
router.get('/usuarios', requireAuth, requireRoles('administrador'), async (_req, res, next) => {
  try {
    const db = await readDb();
    const usuarios = db.usuarios.map((user) => {
      const { contrasenaHash, contrasena_hash, ...safeUser } = user;
      return serializeUser(db, safeUser);
    });
    return res.json({ ok: true, usuarios });
  } catch (error) {
    return next(error);
  }
});

router.get('/dashboard', requireAuth, async (req, res, next) => {
  try {
    const db = await readDb();
    const visible = getVisibleEnvios(db, req.user);
    const envios = enrichEnvios({ ...db, envios: visible });
    const visibleVehicleIds = req.user.id_rol === 3
      ? new Set(db.vehiculos
        .filter((vehicle) => vehicle.id_conductor === req.user.id_usuario)
        .map((vehicle) => vehicle.id_vehiculo))
      : null;
    const vehicles = visibleVehicleIds
      ? db.vehiculos.filter((vehicle) => visibleVehicleIds.has(vehicle.id_vehiculo))
      : db.vehiculos;

    const vehiculosDisponibles = vehicles.filter((v) => v.estado === 'disponible').length;

    return res.json({
      ok: true,
      kpis: {
        totalEnvios: envios.length,
        enTransito: envios.filter((e) => e.estado === 'en_transito').length,
        entregados: envios.filter((e) => e.estado === 'entregado').length,
        pendientes: envios.filter((e) => e.estado === 'pendiente').length,
        vehiculosDisponibles,
        totalVehiculos: vehicles.length,
      },
      enviosRecientes: envios.slice(0, 5),
    });
  } catch (error) {
    return next(error);
  }
});

// ==================== PEDIDOS / ENVÍOS Y PAQUETES ====================
router.get('/envios', requireAuth, async (req, res, next) => {
  try {
    const db = await readDb();
    const estado = cleanText(req.query?.estado, 30);
    const q = cleanText(req.query?.q, 80).toLowerCase();

    const todos = enrichEnvios({ ...db, envios: getVisibleEnvios(db, req.user) });
    const filtrados = todos.filter((env) => {
      const okEstado = !estado || estado === 'todos' || env.estado === estado;
      const okTexto =
        !q ||
        env.codigo_envio.toLowerCase().includes(q) ||
        env.clienteNombre.toLowerCase().includes(q) ||
        env.rutaNombre.toLowerCase().includes(q) ||
        env.vehiculoPlaca.toLowerCase().includes(q);
      return okEstado && okTexto;
    });

    return res.json({
      ok: true,
      envios: filtrados,
      catalogos: {
        vehiculos: [1, 2].includes(req.user.id_rol) ? db.vehiculos : [],
        rutas: db.rutas,
        categorias: db.categorias,
        clientes: [1, 2].includes(req.user.id_rol)
          ? db.usuarios.filter((u) => u.id_rol === 4).map((u) => serializeUser(db, u))
          : [],
      },
    });
  } catch (error) {
    return next(error);
  }
});

router.post('/envios', requireAuth, requireRoles('administrador', 'coordinador', 'cliente'), async (req, res, next) => {
  try {
    const descripcionPaquete = cleanText(req.body?.descripcionPaquete, 200);
    const pesoKg = Number.parseFloat(req.body?.pesoKg);
    const idCategoria = positiveId(req.body?.idCategoria, 1);
    const idRuta = positiveId(req.body?.idRuta, 1);
    const idVehiculo = positiveId(req.body?.idVehiculo);
    const idCliente = req.user.id_rol === 4
      ? req.user.id_usuario
      : positiveId(req.body?.idCliente, 7);
    const observaciones = cleanText(req.body?.observaciones, 250);

    const fields = {};
    if (descripcionPaquete.length < 3 || exceedsMaxLength(req.body?.descripcionPaquete, 200)) {
      fields.descripcionPaquete = 'Describe el contenido del paquete (mínimo 3 caracteres).';
    }
    if (!Number.isFinite(pesoKg) || pesoKg <= 0 || pesoKg > 5000) {
      fields.pesoKg = 'Ingresa un peso válido en kg (0.1 a 5000).';
    }
    if (!Number.isInteger(idCategoria)) fields.idCategoria = 'Selecciona una categoría válida.';
    if (!Number.isInteger(idRuta)) fields.idRuta = 'Selecciona una ruta válida.';
    if (!Number.isInteger(idVehiculo) && idVehiculo !== null) {
      fields.idVehiculo = 'Selecciona un vehículo válido.';
    }
    if (!Number.isInteger(idCliente)) fields.idCliente = 'Selecciona un cliente válido.';
    if (exceedsMaxLength(req.body?.observaciones, 250)) {
      fields.observaciones = 'Las observaciones no pueden superar 250 caracteres.';
    }
    if (req.user.id_rol === 4 && req.body?.idVehiculo) {
      fields.idVehiculo = 'Los clientes no pueden asignar vehículos.';
    }

    if (Object.keys(fields).length > 0) {
      return res.status(400).json({ ok: false, error: 'Revisa los datos del nuevo envío.', fields });
    }

    const db = await readDb();
    if (!db.categorias.some((category) => category.id_categoria === idCategoria)) {
      fields.idCategoria = 'La categoría seleccionada no existe.';
    }
    if (!db.rutas.some((route) => route.id_ruta === idRuta)) {
      fields.idRuta = 'La ruta seleccionada no existe.';
    }
    if (idVehiculo !== null && !db.vehiculos.some(
      (vehicle) => vehicle.id_vehiculo === idVehiculo && vehicle.estado === 'disponible'
    )) {
      fields.idVehiculo = 'El vehículo no existe o no está disponible.';
    }
    if (!db.usuarios.some((user) => user.id_usuario === idCliente && user.id_rol === 4)) {
      fields.idCliente = 'El cliente seleccionado no existe.';
    }
    if (Object.keys(fields).length > 0) {
      return res.status(400).json({ ok: false, error: 'Revisa los datos del nuevo envío.', fields });
    }

    const creado = await updateDb((db) => {
      const nextEnvioId = (db.envios.at(-1)?.id_envio || 0) + 1;
      const codigoEnvio = `FLX-${new Date().getFullYear()}${String(nextEnvioId).padStart(4, '0')}`;
      const nowStr = new Date().toISOString().slice(0, 19).replace('T', ' ');
      const estDate = new Date(Date.now() + 1000 * 60 * 60 * 24).toISOString().slice(0, 19).replace('T', ' ');
      const sensor = db.sensores.find(
        (item) => item.id_vehiculo === idVehiculo && item.tipo === 'gps' && item.estado === 'activo'
      );

      const nuevoEnvio = {
        id_envio: nextEnvioId,
        codigo_envio: codigoEnvio,
        fecha_envio: nowStr,
        fecha_entrega_est: estDate,
        fecha_entrega_real: null,
        estado: idVehiculo ? 'en_transito' : 'pendiente',
        observaciones: observaciones || 'Registrado desde Web-App FLUX',
        id_cliente: idCliente,
        id_vehiculo: idVehiculo,
        id_ruta: idRuta,
        id_coordinador: req.user.id_rol === 2 ? req.user.id_usuario : null,
      };
      db.envios.unshift(nuevoEnvio);

      const nuevoPaquete = {
        id_paquete: (db.paquetes.at(-1)?.id_paquete || 0) + 1,
        descripcion: descripcionPaquete,
        peso_kg: pesoKg,
        volumen_m3: Number((pesoKg * 0.015).toFixed(4)),
        estado: idVehiculo ? 'en_transito' : 'preparacion',
        id_envio: nextEnvioId,
        id_sensor: sensor?.id_sensor || null,
        id_categoria: idCategoria,
      };
      db.paquetes.push(nuevoPaquete);

      const ruta = db.rutas.find((r) => r.id_ruta === idRuta);
      const ciudadOrigen = db.ciudades.find((c) => c.id_ciudad === ruta?.id_ciudad_origen) || db.ciudades[0];
      db.seguimiento.push({
        id_seguimiento: (db.seguimiento.at(-1)?.id_seguimiento || 0) + 1,
        fecha_hora: nowStr,
        latitud: ciudadOrigen.lat,
        longitud: ciudadOrigen.lng,
        velocidad_kmh: 0,
        descripcion_evento: `Orden creada en ${ciudadOrigen.nombre_ciudad}`,
        tipo_evento: 'recogida',
        id_envio: nextEnvioId,
        id_vehiculo: idVehiculo,
      });

      return nuevoEnvio;
    });

    return res.status(201).json({
      ok: true,
      message: `Envío ${creado.codigo_envio} creado exitosamente.`,
      envio: creado,
    });
  } catch (error) {
    return next(error);
  }
});

router.patch(
  '/envios/:id/estado',
  requireAuth,
  requireRoles('administrador', 'coordinador', 'conductor'),
  async (req, res, next) => {
  try {
    const idEnvio = Number.parseInt(req.params.id, 10);
    const nuevoEstado = cleanText(req.body?.estado, 30);
    const estadosValidos = new Set(['pendiente', 'en_transito', 'entregado']);

    if (!Number.isInteger(idEnvio) || !estadosValidos.has(nuevoEstado)) {
      return res.status(400).json({ ok: false, error: 'Datos inválidos para actualizar estado.' });
    }

    const currentDb = await readDb();
    const currentEnvio = currentDb.envios.find((envio) => envio.id_envio === idEnvio);
    if (!currentEnvio) {
      return res.status(404).json({ ok: false, error: 'Envío no encontrado.' });
    }

    if (
      req.user.id_rol === 2 &&
      currentEnvio.id_coordinador !== req.user.id_usuario
    ) {
      return res.status(403).json({ ok: false, error: 'No puedes modificar envíos de otro coordinador.' });
    }
    if (req.user.id_rol === 3) {
      const vehicle = currentDb.vehiculos.find(
        (item) => item.id_vehiculo === currentEnvio.id_vehiculo
      );
      if (!vehicle || vehicle.id_conductor !== req.user.id_usuario) {
        return res.status(403).json({ ok: false, error: 'Este envío no está asignado a tu flota.' });
      }
    }

    const nextStates = {
      pendiente: 'en_transito',
      en_transito: 'entregado',
      entregado: null,
    };
    if (nextStates[currentEnvio.estado] !== nuevoEstado) {
      return res.status(409).json({
        ok: false,
        error: `No se puede cambiar el envío de "${currentEnvio.estado}" a "${nuevoEstado}".`,
      });
    }

    const updated = await updateDb((db) => {
      const envio = db.envios.find((e) => e.id_envio === idEnvio);
      if (!envio) return null;
      const nowStr = new Date().toISOString().slice(0, 19).replace('T', ' ');
      envio.estado = nuevoEstado;
      if (nuevoEstado === 'entregado') {
        envio.fecha_entrega_real = nowStr;
      }

      db.paquetes
        .filter((p) => p.id_envio === idEnvio)
        .forEach((p) => {
          p.estado = nuevoEstado === 'pendiente' ? 'preparacion' : nuevoEstado;
        });

      const ruta = db.rutas.find((r) => r.id_ruta === envio.id_ruta);
      const ciudadDestino = db.ciudades.find((c) => c.id_ciudad === ruta?.id_ciudad_destino) || db.ciudades[0];
      db.seguimiento.push({
        id_seguimiento: (db.seguimiento.at(-1)?.id_seguimiento || 0) + 1,
        fecha_hora: nowStr,
        latitud: ciudadDestino.lat,
        longitud: ciudadDestino.lng,
        velocidad_kmh: nuevoEstado === 'entregado' ? 0 : 62.5,
        descripcion_evento:
          nuevoEstado === 'entregado'
            ? `Entrega confirmada en ${ciudadDestino.nombre_ciudad}`
            : `Despacho en tránsito hacia ${ciudadDestino.nombre_ciudad}`,
        tipo_evento: nuevoEstado === 'entregado' ? 'entrega' : 'posicion',
        id_envio: idEnvio,
        id_vehiculo: envio.id_vehiculo,
      });

      return envio;
    });

    if (!updated) {
      return res.status(404).json({ ok: false, error: 'Envío no encontrado.' });
    }

    return res.json({ ok: true, envio: updated });
  } catch (error) {
    return next(error);
  }
});

// ==================== RUTAS, TELEMETRÍA & OPTIMIZADOR IA ====================
router.get('/rutas', requireAuth, requireRoles('administrador', 'coordinador', 'conductor'), async (req, res, next) => {
  try {
    const db = await readDb();
    const visibleEnvios = getVisibleEnvios(db, req.user);
    const visibleEnvioIds = new Set(visibleEnvios.map((envio) => envio.id_envio));
    const visibleRouteIds = new Set(visibleEnvios.map((envio) => envio.id_ruta));
    const routes = req.user.id_rol === 3
      ? db.rutas.filter((route) => visibleRouteIds.has(route.id_ruta))
      : db.rutas;
    const rutasCompletas = routes.map((r) => {
      const origen = db.ciudades.find((c) => c.id_ciudad === r.id_ciudad_origen);
      const destino = db.ciudades.find((c) => c.id_ciudad === r.id_ciudad_destino);
      return {
        ...r,
        ciudadOrigen: origen?.nombre_ciudad || '',
        ciudadDestino: destino?.nombre_ciudad || '',
      };
    });

    return res.json({
      ok: true,
      ciudades: db.ciudades,
      rutas: rutasCompletas,
      seguimientos: db.seguimiento.filter((event) => visibleEnvioIds.has(event.id_envio)),
    });
  } catch (error) {
    return next(error);
  }
});

router.post(
  '/rutas/optimizar',
  requireAuth,
  requireRoles('administrador', 'coordinador'),
  async (req, res, next) => {
  try {
    const paradasIds = Array.isArray(req.body?.paradas) ? req.body.paradas.map(Number) : [];
    const db = await readDb();
    const seleccionadas = paradasIds
      .map((id) => db.ciudades.find((c) => c.id_ciudad === id))
      .filter(Boolean);

    if (seleccionadas.length < 3) {
      return res.status(400).json({
        ok: false,
        error: 'Selecciona al menos 3 ciudades (origen + 2 paradas) para calcular la ruta óptima.',
      });
    }

    // Distancia en el orden ingresado manualmente
    let distanciaManual = 0;
    for (let i = 0; i < seleccionadas.length - 1; i++) {
      distanciaManual += haversineKm(
        seleccionadas[i].lat,
        seleccionadas[i].lng,
        seleccionadas[i + 1].lat,
        seleccionadas[i + 1].lng
      );
    }

    // Algoritmo Vecino Más Cercano partiendo desde la primera ciudad
    const pendientes = [...seleccionadas];
    const ordenOptimo = [pendientes.shift()];
    let distanciaOptima = 0;

    while (pendientes.length > 0) {
      const actual = ordenOptimo.at(-1);
      let mejorIdx = 0;
      let mejorDist = Infinity;

      pendientes.forEach((cand, idx) => {
        const d = haversineKm(actual.lat, actual.lng, cand.lat, cand.lng);
        if (d < mejorDist) {
          mejorDist = d;
          mejorIdx = idx;
        }
      });

      distanciaOptima += mejorDist;
      ordenOptimo.push(pendientes.splice(mejorIdx, 1)[0]);
    }

    const ahorroKm = Math.max(0, distanciaManual - distanciaOptima);
    const ahorroPct = distanciaManual > 0 ? Math.round((ahorroKm / distanciaManual) * 100) : 0;

    return res.json({
      ok: true,
      ordenManual: seleccionadas,
      ordenOptimo,
      distanciaManualKm: Number(distanciaManual.toFixed(1)),
      distanciaOptimaKm: Number(distanciaOptima.toFixed(1)),
      ahorroKm: Number(ahorroKm.toFixed(1)),
      ahorroPct,
    });
  } catch (error) {
    return next(error);
  }
});

// ==================== FLOTA, SENSORES IOT Y ALERTAS ====================
router.get('/flota', requireAuth, requireRoles('administrador', 'coordinador'), async (_req, res, next) => {
  try {
    const db = await readDb();
    const flota = db.vehiculos.map((v) => {
      const conductor = db.usuarios.find((u) => u.id_usuario === v.id_conductor);
      const sensores = db.sensores.filter((s) => s.id_vehiculo === v.id_vehiculo);
      return {
        ...v,
        conductorNombre: conductor ? `${conductor.nombre} ${conductor.apellido}` : 'Sin conductor asignado',
        sensores,
      };
    });

    const alertas = [
      ...db.seguimiento
        .filter((s) => s.tipo_evento === 'alerta_ia')
        .map((s) => ({
          id: `seg-${s.id_seguimiento}`,
          nivel: 'advertencia',
          origen: 'Motor IA Tráfico',
          titulo: s.descripcion_evento,
          detalle: `Envío #${s.id_envio} · Velocidad ${s.velocidad_kmh} km/h (${s.latitud}, ${s.longitud})`,
          fecha: s.fecha_hora,
        })),
      ...db.sensores
        .filter((s) => s.estado === 'falla')
        .map((s) => {
          const veh = db.vehiculos.find((v) => v.id_vehiculo === s.id_vehiculo);
          return {
            id: `sen-${s.id_sensor}`,
            nivel: 'critico',
            origen: 'Telemetría IoT',
            titulo: `Sensor ${s.codigo_sensor} reporta FALLA`,
            detalle: `Vehículo ${veh?.placa || s.id_vehiculo} (${veh?.marca} ${veh?.modelo}) requiere revisión técnica.`,
            fecha: s.fecha_install,
          };
        }),
    ];

    return res.json({ ok: true, flota, alertas });
  } catch (error) {
    return next(error);
  }
});

// ==================== CHATBOT DE SOPORTE 24/7 ====================
router.post('/chatbot', requireAuth, async (req, res, next) => {
  try {
    const pregunta = cleanText(req.body?.mensaje, 300);
    if (!pregunta) {
      return res.status(400).json({ ok: false, error: 'Escribe una pregunta para el asistente FLUX.' });
    }

    const db = await readDb();
    const visibleEnvios = getVisibleEnvios(db, req.user);
    const lower = pregunta.toLowerCase();
    const codeMatch = pregunta.toUpperCase().match(/FLX-\d{6,}/);

    if (codeMatch) {
      const envio = enrichEnvios({ ...db, envios: visibleEnvios })
        .find((e) => e.codigo_envio === codeMatch[0]);
      if (!envio) {
        return res.json({
          ok: true,
          respuesta: 'No encontré esa guía entre los envíos disponibles para tu cuenta.',
        });
      }
      const ultimoEvento = envio.eventos.at(-1);
      return res.json({
        ok: true,
        respuesta: `Guía ${envio.codigo_envio} (${envio.rutaNombre}): estado actual "${envio.estado.replace('_', ' ')}", vehículo ${envio.vehiculoPlaca}. ${
          ultimoEvento ? `Último reporte: ${ultimoEvento.descripcion_evento} (${ultimoEvento.fecha_hora}).` : 'Aún sin eventos GPS registrados.'
        }`,
      });
    }

    if (lower.includes('alerta') || lower.includes('falla') || lower.includes('sensor')) {
      const puedeVerAlertas = [1, 2].includes(req.user.id_rol);
      const fallas = puedeVerAlertas ? db.sensores.filter((s) => s.estado === 'falla') : [];
      const visibleIds = new Set(visibleEnvios.map((envio) => envio.id_envio));
      const alertasIA = puedeVerAlertas
        ? db.seguimiento.filter((s) => s.tipo_evento === 'alerta_ia' && visibleIds.has(s.id_envio))
        : [];
      return res.json({
        ok: true,
        respuesta: `Hay ${fallas.length} sensor(es) en falla (${fallas.map((f) => f.codigo_sensor).join(', ')}) y ${alertasIA.length} alerta(s) de tráfico IA activa(s). Puedes verlas en el panel "Alertas e IoT".`,
      });
    }

    if (lower.includes('precio') || lower.includes('plan') || lower.includes('costo')) {
      return res.json({
        ok: true,
        respuesta:
          'Según nuestro Plan de Negocio: Plan Básico $180.000 COP/vehículo/mes, Plan Profesional $260.000 COP/vehículo/mes e Implementación inicial $3.500.000 COP (10 % de descuento desde 21 vehículos).',
      });
    }

    if (lower.includes('pendiente') || lower.includes('envio') || lower.includes('pedido')) {
      const pend = visibleEnvios.filter((e) => e.estado === 'pendiente').map((e) => e.codigo_envio);
      const trans = visibleEnvios.filter((e) => e.estado === 'en_transito').map((e) => e.codigo_envio);
      return res.json({
        ok: true,
        respuesta: `Resumen actual: ${trans.length} envío(s) en tránsito (${trans.join(', ')}) y ${pend.length} pendiente(s) (${pend.join(', ')}). Escribe un código FLX-... para ver su ubicación exacta.`,
      });
    }

    return res.json({
      ok: true,
      respuesta:
        'Puedo consultar el estado de tus guías, revisar alertas y listar tus envíos pendientes. Escribe el código de una guía o pregunta por alertas y pendientes.',
    });
  } catch (error) {
    return next(error);
  }
});

export default router;
