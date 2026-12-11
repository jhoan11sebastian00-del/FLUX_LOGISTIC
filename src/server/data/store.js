import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const DB_PATH = join(__dirname, 'db.json');

let writeQueue = Promise.resolve();

/**
 * Genera un hash seguro con salt usando scrypt (nativo de Node.js).
 */
export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

/**
 * Verifica una contraseña contra el hash almacenado con comparación en tiempo constante.
 */
export function verifyPassword(password, storedHash) {
  if (!storedHash || !storedHash.includes(':')) return false;
  const [salt, originalHash] = storedHash.split(':');
  const derived = crypto.scryptSync(password, salt, 64);
  const originalBuffer = Buffer.from(originalHash, 'hex');
  if (derived.length !== originalBuffer.length) return false;
  return crypto.timingSafeEqual(derived, originalBuffer);
}

/**
 * Semilla inicial fiel al esquema relacional y datos reales de BD_FLUX.sql (MySQL 8).
 */
function createInitialData() {
  const demoHash = hashPassword('1234');

  return {
    roles: [
      { id_rol: 1, nombre_rol: 'administrador', descripcion: 'Acceso total al sistema y métricas globales' },
      { id_rol: 2, nombre_rol: 'coordinador', descripcion: 'Gestiona envíos, rutas, vehículos y alertas' },
      { id_rol: 3, nombre_rol: 'conductor', descripcion: 'Visualiza sus rutas asignadas y actualiza entregas' },
      { id_rol: 4, nombre_rol: 'cliente', descripcion: 'Crea envíos y hace seguimiento en tiempo real' },
    ],
    usuarios: [
      {
        id_usuario: 1,
        usuario: 'admin',
        nombre: 'Jhoan',
        apellido: 'Contreras Tello',
        correo: 'jhoan@flux.co',
        telefono: '3001112233',
        empresa: 'FLUX Logistic HQ',
        contrasenaHash: demoHash,
        id_rol: 1,
        activo: 1,
      },
      {
        id_usuario: 2,
        usuario: 'laura.ospina',
        nombre: 'Laura',
        apellido: 'Ospina Rios',
        correo: 'laura.ospina@flux.co',
        telefono: '3102223344',
        empresa: 'FLUX Operaciones Valle',
        contrasenaHash: demoHash,
        id_rol: 2,
        activo: 1,
      },
      {
        id_usuario: 3,
        usuario: 'carlos.mejia',
        nombre: 'Carlos',
        apellido: 'Mejia Vargas',
        correo: 'carlos.mejia@flux.co',
        telefono: '3153334455',
        empresa: 'FLUX Operaciones Valle',
        contrasenaHash: demoHash,
        id_rol: 2,
        activo: 1,
      },
      {
        id_usuario: 4,
        usuario: 'pedro.ramirez',
        nombre: 'Pedro',
        apellido: 'Ramirez Silva',
        correo: 'pedro.ramirez@flux.co',
        telefono: '3204445566',
        empresa: 'Flota FLUX',
        contrasenaHash: demoHash,
        id_rol: 3,
        activo: 1,
      },
      {
        id_usuario: 5,
        usuario: 'andres.torres',
        nombre: 'Andres',
        apellido: 'Torres Lozano',
        correo: 'andres.torres@flux.co',
        telefono: '3115556677',
        empresa: 'Flota FLUX',
        contrasenaHash: demoHash,
        id_rol: 3,
        activo: 1,
      },
      {
        id_usuario: 6,
        usuario: 'sofia.moreno',
        nombre: 'Sofia',
        apellido: 'Moreno Castro',
        correo: 'sofia.moreno@flux.co',
        telefono: '3006667788',
        empresa: 'Flota FLUX',
        contrasenaHash: demoHash,
        id_rol: 3,
        activo: 1,
      },
      {
        id_usuario: 7,
        usuario: 'logico',
        nombre: 'LogiCo',
        apellido: 'SAS',
        correo: 'logico@empresa.co',
        telefono: '6024112233',
        empresa: 'LogiCo S.A.S.',
        contrasenaHash: demoHash,
        id_rol: 4,
        activo: 1,
      },
      {
        id_usuario: 8,
        usuario: 'maria.gp',
        nombre: 'Maria',
        apellido: 'Gonzalez Pava',
        correo: 'maria.gp@gmail.com',
        telefono: '3174440011',
        empresa: 'Distribuciones GP',
        contrasenaHash: demoHash,
        id_rol: 4,
        activo: 1,
      },
      {
        id_usuario: 9,
        usuario: 'juanita.perez',
        nombre: 'Juanita',
        apellido: 'Perez Valencia',
        correo: 'juanita.perez@gmail.com',
        telefono: '3023331122',
        empresa: 'Comercializadora Valencia',
        contrasenaHash: demoHash,
        id_rol: 4,
        activo: 1,
      },
      {
        id_usuario: 10,
        usuario: 'fdiaz',
        nombre: 'Fernando',
        apellido: 'Diaz Montoya',
        correo: 'fdiaz@hotmail.com',
        telefono: '3192223344',
        empresa: 'FarmaValle',
        contrasenaHash: demoHash,
        id_rol: 4,
        activo: 1,
      },
    ],
    ciudades: [
      { id_ciudad: 1, nombre_ciudad: 'Cali', departamento: 'Valle del Cauca', lat: 3.4516, lng: -76.5320 },
      { id_ciudad: 2, nombre_ciudad: 'Bogotá', departamento: 'Cundinamarca', lat: 4.7110, lng: -74.0721 },
      { id_ciudad: 3, nombre_ciudad: 'Medellín', departamento: 'Antioquia', lat: 6.2442, lng: -75.5812 },
      { id_ciudad: 4, nombre_ciudad: 'Buenaventura', departamento: 'Valle del Cauca', lat: 3.8801, lng: -77.0311 },
      { id_ciudad: 5, nombre_ciudad: 'Palmira', departamento: 'Valle del Cauca', lat: 3.5394, lng: -76.3036 },
      { id_ciudad: 6, nombre_ciudad: 'Buga', departamento: 'Valle del Cauca', lat: 3.9009, lng: -76.2978 },
      { id_ciudad: 7, nombre_ciudad: 'Tuluá', departamento: 'Valle del Cauca', lat: 4.0847, lng: -76.1954 },
      { id_ciudad: 8, nombre_ciudad: 'Manizales', departamento: 'Caldas', lat: 5.0703, lng: -75.5138 },
    ],
    categorias: [
      { id_categoria: 1, nombre: 'Electrónica', descripcion: 'Computadores, celulares y accesorios' },
      { id_categoria: 2, nombre: 'Documentos', descripcion: 'Papeles y contratos importantes' },
      { id_categoria: 3, nombre: 'Alimentos', descripcion: 'Comida y productos perecederos' },
      { id_categoria: 4, nombre: 'Ropa', descripcion: 'Prendas de vestir y accesorios' },
      { id_categoria: 5, nombre: 'Industrial', descripcion: 'Piezas y equipos pesados' },
      { id_categoria: 6, nombre: 'Farmacéutico', descripcion: 'Medicamentos y productos de salud' },
    ],
    vehiculos: [
      { id_vehiculo: 1, placa: 'FLX001', marca: 'Chevrolet', modelo: 'NHR', anio: 2022, capacidad_kg: 2500, estado: 'disponible', id_conductor: 4 },
      { id_vehiculo: 2, placa: 'FLX002', marca: 'Hino', modelo: '300 Series', anio: 2021, capacidad_kg: 4000, estado: 'disponible', id_conductor: 5 },
      { id_vehiculo: 3, placa: 'FLX003', marca: 'JAC', modelo: 'N75', anio: 2023, capacidad_kg: 3500, estado: 'disponible', id_conductor: 6 },
      { id_vehiculo: 4, placa: 'FLX004', marca: 'Foton', modelo: 'Aumark 5', anio: 2020, capacidad_kg: 5000, estado: 'mantenimiento', id_conductor: null },
      { id_vehiculo: 5, placa: 'FLX005', marca: 'Chevrolet', modelo: 'N300', anio: 2023, capacidad_kg: 1500, estado: 'disponible', id_conductor: null },
    ],
    sensores: [
      { id_sensor: 1, codigo_sensor: 'GPS-FLX001-A', tipo: 'gps', estado: 'activo', id_vehiculo: 1, fecha_install: '2023-01-15' },
      { id_sensor: 2, codigo_sensor: 'GPS-FLX001-B', tipo: 'temperatura', estado: 'activo', id_vehiculo: 1, fecha_install: '2023-01-15' },
      { id_sensor: 3, codigo_sensor: 'GPS-FLX002-A', tipo: 'gps', estado: 'activo', id_vehiculo: 2, fecha_install: '2022-08-10' },
      { id_sensor: 4, codigo_sensor: 'GPS-FLX003-A', tipo: 'gps', estado: 'activo', id_vehiculo: 3, fecha_install: '2023-06-20' },
      { id_sensor: 5, codigo_sensor: 'GPS-FLX003-B', tipo: 'acelerometro', estado: 'activo', id_vehiculo: 3, fecha_install: '2023-06-20' },
      { id_sensor: 6, codigo_sensor: 'GPS-FLX004-A', tipo: 'gps', estado: 'falla', id_vehiculo: 4, fecha_install: '2021-03-05' },
      { id_sensor: 7, codigo_sensor: 'GPS-FLX005-A', tipo: 'gps', estado: 'activo', id_vehiculo: 5, fecha_install: '2023-11-01' },
    ],
    rutas: [
      { id_ruta: 1, nombre_ruta: 'Cali a Bogotá', tipo: 'interurbana', distancia_km: 465.0, tiempo_estimado: 480, id_ciudad_origen: 1, id_ciudad_destino: 2 },
      { id_ruta: 2, nombre_ruta: 'Cali a Medellín', tipo: 'interurbana', distancia_km: 425.0, tiempo_estimado: 450, id_ciudad_origen: 1, id_ciudad_destino: 3 },
      { id_ruta: 3, nombre_ruta: 'Cali a Buenaventura', tipo: 'interurbana', distancia_km: 95.0, tiempo_estimado: 120, id_ciudad_origen: 1, id_ciudad_destino: 4 },
      { id_ruta: 4, nombre_ruta: 'Cali a Palmira', tipo: 'urbana', distancia_km: 25.0, tiempo_estimado: 35, id_ciudad_origen: 1, id_ciudad_destino: 5 },
      { id_ruta: 5, nombre_ruta: 'Palmira a Buga', tipo: 'interurbana', distancia_km: 50.0, tiempo_estimado: 55, id_ciudad_origen: 5, id_ciudad_destino: 6 },
      { id_ruta: 6, nombre_ruta: 'Buga a Tuluá', tipo: 'interurbana', distancia_km: 30.0, tiempo_estimado: 35, id_ciudad_origen: 6, id_ciudad_destino: 7 },
      { id_ruta: 7, nombre_ruta: 'Cali a Manizales', tipo: 'interurbana', distancia_km: 185.0, tiempo_estimado: 210, id_ciudad_origen: 1, id_ciudad_destino: 8 },
      { id_ruta: 8, nombre_ruta: 'Bogotá a Medellín', tipo: 'interurbana', distancia_km: 415.0, tiempo_estimado: 440, id_ciudad_origen: 2, id_ciudad_destino: 3 },
    ],
    envios: [
      { id_envio: 1, codigo_envio: 'FLX-20260001', fecha_envio: '2026-05-28 08:00:00', fecha_entrega_est: '2026-05-28 16:00:00', fecha_entrega_real: '2026-05-28 15:42:00', estado: 'entregado', observaciones: 'Envío urgente LogiCo SAS', id_cliente: 7, id_vehiculo: 1, id_ruta: 4, id_coordinador: 2 },
      { id_envio: 2, codigo_envio: 'FLX-20260006', fecha_envio: '2026-05-27 14:00:00', fecha_entrega_est: '2026-05-28 09:00:00', fecha_entrega_real: '2026-05-28 08:55:00', estado: 'entregado', observaciones: 'Ruta Buenaventura', id_cliente: 8, id_vehiculo: 1, id_ruta: 3, id_coordinador: 2 },
      { id_envio: 3, codigo_envio: 'FLX-20260002', fecha_envio: '2026-05-29 09:30:00', fecha_entrega_est: '2026-05-30 18:00:00', fecha_entrega_real: null, estado: 'en_transito', observaciones: 'Frágil manejar con cuidado', id_cliente: 8, id_vehiculo: 2, id_ruta: 1, id_coordinador: 2 },
      { id_envio: 4, codigo_envio: 'FLX-20260003', fecha_envio: '2026-05-30 07:00:00', fecha_entrega_est: '2026-05-31 12:00:00', fecha_entrega_real: null, estado: 'en_transito', observaciones: 'Entrega en la mañana', id_cliente: 9, id_vehiculo: 3, id_ruta: 2, id_coordinador: 3 },
      { id_envio: 5, codigo_envio: 'FLX-20260004', fecha_envio: '2026-05-31 10:00:00', fecha_entrega_est: '2026-06-01 17:00:00', fecha_entrega_real: null, estado: 'pendiente', observaciones: 'Cadena de frío prioritaria', id_cliente: 10, id_vehiculo: null, id_ruta: 1, id_coordinador: 3 },
      { id_envio: 6, codigo_envio: 'FLX-20260005', fecha_envio: '2026-05-31 11:30:00', fecha_entrega_est: '2026-06-02 10:00:00', fecha_entrega_real: null, estado: 'pendiente', observaciones: 'Lote industrial número 5', id_cliente: 7, id_vehiculo: null, id_ruta: 7, id_coordinador: 2 },
    ],
    paquetes: [
      { id_paquete: 1, descripcion: 'Laptop Dell XPS 15', peso_kg: 2.5, volumen_m3: 0.04, estado: 'entregado', id_envio: 1, id_sensor: 1, id_categoria: 1 },
      { id_paquete: 2, descripcion: 'Monitor 27 pulgadas LG', peso_kg: 7.2, volumen_m3: 0.12, estado: 'entregado', id_envio: 1, id_sensor: null, id_categoria: 1 },
      { id_paquete: 3, descripcion: 'Tabla de surf', peso_kg: 8.0, volumen_m3: 0.25, estado: 'entregado', id_envio: 2, id_sensor: 7, id_categoria: 4 },
      { id_paquete: 4, descripcion: 'Documentos contratos Q2 2026', peso_kg: 0.3, volumen_m3: 0.01, estado: 'en_transito', id_envio: 3, id_sensor: 3, id_categoria: 2 },
      { id_paquete: 5, descripcion: 'Caja de ropa temporada', peso_kg: 5.1, volumen_m3: 0.09, estado: 'en_transito', id_envio: 3, id_sensor: null, id_categoria: 4 },
      { id_paquete: 6, descripcion: 'Repuestos industriales lote A', peso_kg: 18.0, volumen_m3: 0.35, estado: 'en_transito', id_envio: 4, id_sensor: 4, id_categoria: 5 },
      { id_paquete: 7, descripcion: 'Repuestos industriales lote B', peso_kg: 14.5, volumen_m3: 0.28, estado: 'en_transito', id_envio: 4, id_sensor: null, id_categoria: 5 },
      { id_paquete: 8, descripcion: 'Caja medicamentos urgentes', peso_kg: 3.2, volumen_m3: 0.05, estado: 'preparacion', id_envio: 5, id_sensor: null, id_categoria: 6 },
      { id_paquete: 9, descripcion: 'Válvulas industriales x50', peso_kg: 25.0, volumen_m3: 0.42, estado: 'preparacion', id_envio: 6, id_sensor: null, id_categoria: 5 },
    ],
    seguimiento: [
      { id_seguimiento: 1, fecha_hora: '2026-05-28 08:05:00', latitud: 3.4516, longitud: -76.5320, velocidad_kmh: 0.0, descripcion_evento: 'Recogida en Cali', tipo_evento: 'recogida', id_envio: 1, id_vehiculo: 1 },
      { id_seguimiento: 2, fecha_hora: '2026-05-28 08:30:00', latitud: 3.4900, longitud: -76.4100, velocidad_kmh: 55.0, descripcion_evento: 'En ruta norte de Cali', tipo_evento: 'posicion', id_envio: 1, id_vehiculo: 1 },
      { id_seguimiento: 3, fecha_hora: '2026-05-28 08:52:00', latitud: 3.5394, longitud: -76.3030, velocidad_kmh: 5.0, descripcion_evento: 'Llegando a Palmira', tipo_evento: 'posicion', id_envio: 1, id_vehiculo: 1 },
      { id_seguimiento: 4, fecha_hora: '2026-05-28 08:55:00', latitud: 3.5394, longitud: -76.3030, velocidad_kmh: 0.0, descripcion_evento: 'Entrega exitosa en Palmira', tipo_evento: 'entrega', id_envio: 1, id_vehiculo: 1 },
      { id_seguimiento: 5, fecha_hora: '2026-05-27 14:05:00', latitud: 3.4516, longitud: -76.5320, velocidad_kmh: 0.0, descripcion_evento: 'Recogida en Cali', tipo_evento: 'recogida', id_envio: 2, id_vehiculo: 1 },
      { id_seguimiento: 6, fecha_hora: '2026-05-27 15:10:00', latitud: 3.7200, longitud: -76.9100, velocidad_kmh: 70.0, descripcion_evento: 'En ruta a Buenaventura', tipo_evento: 'posicion', id_envio: 2, id_vehiculo: 1 },
      { id_seguimiento: 7, fecha_hora: '2026-05-27 15:55:00', latitud: 3.8801, longitud: -77.0311, velocidad_kmh: 0.0, descripcion_evento: 'Entrega exitosa Buenaventura', tipo_evento: 'entrega', id_envio: 2, id_vehiculo: 1 },
      { id_seguimiento: 8, fecha_hora: '2026-05-29 09:35:00', latitud: 3.4500, longitud: -76.5300, velocidad_kmh: 0.0, descripcion_evento: 'Recogida en Cali', tipo_evento: 'recogida', id_envio: 3, id_vehiculo: 2 },
      { id_seguimiento: 9, fecha_hora: '2026-05-29 10:15:00', latitud: 3.8200, longitud: -76.3500, velocidad_kmh: 85.4, descripcion_evento: 'Pasando por Palmira', tipo_evento: 'posicion', id_envio: 3, id_vehiculo: 2 },
      { id_seguimiento: 10, fecha_hora: '2026-05-29 12:00:00', latitud: 4.0900, longitud: -75.8800, velocidad_kmh: 78.2, descripcion_evento: 'Pasando por Buga', tipo_evento: 'posicion', id_envio: 3, id_vehiculo: 2 },
      { id_seguimiento: 11, fecha_hora: '2026-05-29 14:30:00', latitud: 4.4100, longitud: -75.2200, velocidad_kmh: 90.1, descripcion_evento: 'Llegando a Armenia', tipo_evento: 'posicion', id_envio: 3, id_vehiculo: 2 },
      { id_seguimiento: 12, fecha_hora: '2026-05-29 16:00:00', latitud: 4.5300, longitud: -74.9100, velocidad_kmh: 65.0, descripcion_evento: 'Alerta IA: tráfico denso en vía', tipo_evento: 'alerta_ia', id_envio: 3, id_vehiculo: 2 },
      { id_seguimiento: 13, fecha_hora: '2026-05-30 07:05:00', latitud: 3.4516, longitud: -76.5320, velocidad_kmh: 0.0, descripcion_evento: 'Recogida en Cali', tipo_evento: 'recogida', id_envio: 4, id_vehiculo: 3 },
      { id_seguimiento: 14, fecha_hora: '2026-05-30 09:00:00', latitud: 3.8900, longitud: -76.3000, velocidad_kmh: 80.0, descripcion_evento: 'Pasando por Palmira y Buga', tipo_evento: 'posicion', id_envio: 4, id_vehiculo: 3 },
      { id_seguimiento: 15, fecha_hora: '2026-05-30 11:30:00', latitud: 4.2000, longitud: -75.6500, velocidad_kmh: 75.5, descripcion_evento: 'Cerca de Manizales', tipo_evento: 'posicion', id_envio: 4, id_vehiculo: 3 },
    ],
    contactos: [],
  };
}

async function ensureDbFile() {
  try {
    await fs.access(DB_PATH);
    const raw = await fs.readFile(DB_PATH, 'utf-8');
    const parsed = JSON.parse(raw);
    if (!parsed.envios || !parsed.vehiculos || !parsed.seguimiento) {
      const initial = createInitialData();
      await fs.writeFile(DB_PATH, JSON.stringify(initial, null, 2), 'utf-8');
    }
  } catch {
    const initial = createInitialData();
    await fs.writeFile(DB_PATH, JSON.stringify(initial, null, 2), 'utf-8');
  }
}

export async function readDb() {
  await ensureDbFile();
  const raw = await fs.readFile(DB_PATH, 'utf-8');
  return JSON.parse(raw);
}

export function updateDb(mutator) {
  const nextOperation = writeQueue.then(async () => {
    const db = await readDb();
    const result = await mutator(db);
    await fs.writeFile(DB_PATH, JSON.stringify(db, null, 2), 'utf-8');
    return result;
  });
  writeQueue = nextOperation.catch(() => {});
  return nextOperation;
}
