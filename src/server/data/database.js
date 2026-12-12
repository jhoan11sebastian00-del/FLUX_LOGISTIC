import mysql from 'mysql2/promise';
import { hashPassword } from './password.js';

const requiredTables = [
  'categoria',
  'ciudad',
  'envio',
  'paquete',
  'rol',
  'ruta',
  'seguimiento',
  'sensor',
  'usuario',
  'vehiculo',
];

const cities = [
  [1, 3.4516, -76.532],
  [2, 4.711, -74.0721],
  [3, 6.2442, -75.5812],
  [4, 3.8801, -77.0311],
  [5, 3.5394, -76.3036],
  [6, 3.9009, -76.2978],
  [7, 4.0847, -76.1954],
  [8, 5.0703, -75.5138],
];

export const pool = mysql.createPool({
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number.parseInt(process.env.DB_PORT || '3306', 10),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME || 'flux_logistic',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  charset: 'utf8mb4',
  timezone: 'Z',
  dateStrings: true,
  decimalNumbers: true,
});

async function ensureColumn(connection, table, column, definition) {
  const [rows] = await connection.execute(
    `SELECT COUNT(*) AS total
     FROM information_schema.columns
     WHERE table_schema = DATABASE() AND table_name = ? AND column_name = ?`,
    [table, column]
  );

  if (rows[0].total === 0) {
    await connection.query(`ALTER TABLE \`${table}\` ADD COLUMN \`${column}\` ${definition}`);
  }
}

export async function initializeDatabase() {
  const required = ['DB_USER', 'DB_PASSWORD', 'FLUX_SESSION_SECRET'];
  const missingConfig = required.filter((name) => process.env[name] === undefined);
  if (missingConfig.length > 0) {
    throw new Error(`Configura ${missingConfig.join(' y ')} en el archivo .env para conectar MySQL.`);
  }
  if (process.env.FLUX_SESSION_SECRET.length < 32) {
    throw new Error('FLUX_SESSION_SECRET debe tener al menos 32 caracteres.');
  }

  const connection = await pool.getConnection();
  try {
    const [rows] = await connection.query(
      'SELECT table_name FROM information_schema.tables WHERE table_schema = DATABASE()'
    );
    const existing = new Set(
      rows.map((row) => row.TABLE_NAME || row.table_name)
    );
    const missingTables = requiredTables.filter((table) => !existing.has(table));
    if (missingTables.length > 0) {
      throw new Error(
        `Faltan tablas en ${process.env.DB_NAME || 'flux_logistic'}: ${missingTables.join(', ')}. Importa BD_FLUX.sql primero.`
      );
    }

    await ensureColumn(connection, 'usuario', 'usuario', 'VARCHAR(120) NULL');
    await ensureColumn(connection, 'usuario', 'empresa', 'VARCHAR(120) NULL');
    await ensureColumn(connection, 'usuario', 'rango_vehiculos', 'VARCHAR(20) NULL');
    await ensureColumn(connection, 'usuario', 'acepta_tratamiento', 'TINYINT(1) NOT NULL DEFAULT 0');
    await ensureColumn(connection, 'usuario', 'consentimiento_fecha', 'DATETIME NULL');
    await ensureColumn(connection, 'ciudad', 'lat', 'DECIMAL(10,7) NULL');
    await ensureColumn(connection, 'ciudad', 'lng', 'DECIMAL(10,7) NULL');

    await connection.query(`
      CREATE TABLE IF NOT EXISTS contacto (
        id_contacto INT NOT NULL AUTO_INCREMENT,
        nombre VARCHAR(100) NOT NULL,
        empresa VARCHAR(120) NOT NULL,
        email VARCHAR(120) NOT NULL,
        vehiculos VARCHAR(20) NOT NULL DEFAULT '4-10',
        mensaje VARCHAR(1000) NOT NULL,
        acepta_tratamiento TINYINT(1) NOT NULL,
        consentimiento_fecha DATETIME NOT NULL,
        creado_en DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (id_contacto)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci
    `);

    await connection.query(`
      UPDATE usuario
      SET usuario = CASE
        WHEN id_rol = 1 AND id_usuario = 1 THEN 'admin'
        ELSE LOWER(SUBSTRING_INDEX(correo, '@', 1))
      END
      WHERE usuario IS NULL OR usuario = ''
    `);
    await connection.query(`
      UPDATE usuario
      SET empresa = CASE id_rol
        WHEN 1 THEN 'FLUX Logistic HQ'
        WHEN 2 THEN 'FLUX Operaciones'
        WHEN 3 THEN 'Flota FLUX'
        ELSE 'Cuenta de cliente'
      END
      WHERE empresa IS NULL OR empresa = ''
    `);

    for (const [id, lat, lng] of cities) {
      await connection.execute(
        'UPDATE ciudad SET lat = COALESCE(lat, ?), lng = COALESCE(lng, ?) WHERE id_ciudad = ?',
        [lat, lng, id]
      );
    }

    if (process.env.NODE_ENV !== 'production' && process.env.FLUX_DEMO_CREDENTIALS === 'true') {
      const [result] = await connection.execute(
        "UPDATE usuario SET contrasena_hash = ? WHERE contrasena_hash REGEXP '^hash_[A-Za-z0-9_]+$'",
        [hashPassword(process.env.FLUX_DEMO_PASSWORD || '1234')]
      );
      if (result.affectedRows > 0) {
        console.info(`[FLUX DB] Inicializadas ${result.affectedRows} cuentas demo con la clave local configurada.`);
      }
    }
  } finally {
    connection.release();
  }
}

export async function closeDatabase() {
  await pool.end();
}
