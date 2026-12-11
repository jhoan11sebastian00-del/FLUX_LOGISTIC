import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const DB_PATH = join(__dirname, 'db.json');

// Cola simple para evitar escrituras simultáneas corruptas en el archivo JSON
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

function createInitialData() {
  return {
    usuarios: [
      {
        id: 1,
        usuario: 'admin',
        email: 'admin@fluxlogistic.co',
        contrasenaHash: hashPassword('1234'),
        nombre: 'Administrador Demo',
        empresa: 'FLUX Logistic Demo S.A.S.',
        telefono: '3109876543',
        rol: 'admin',
        vehiculos: '4-10',
        creadoEn: new Date().toISOString(),
      },
    ],
    contactos: [],
    rutas: [
      {
        id: 1,
        placa: 'NKR-302',
        conductor: 'Carlos Ramírez',
        zona: 'Bogotá - Norte',
        entregados: 18,
        totalEntregas: 24,
        estado: 'En Ruta',
        actualizadoEn: new Date().toISOString(),
      },
      {
        id: 2,
        placa: 'WLB-890',
        conductor: 'Jorge Restrepo',
        zona: 'Medellín - Poblado',
        entregados: 22,
        totalEntregas: 22,
        estado: 'Completado',
        actualizadoEn: new Date().toISOString(),
      },
      {
        id: 3,
        placa: 'TKR-511',
        conductor: 'Mateo Cardona',
        zona: 'Cali - Sur',
        entregados: 12,
        totalEntregas: 16,
        estado: 'En Ruta',
        actualizadoEn: new Date().toISOString(),
      },
    ],
  };
}

async function ensureDbFile() {
  try {
    await fs.access(DB_PATH);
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
