import { pool } from './database.js';

let writeQueue = Promise.resolve();

const tables = [
  { key: 'roles', table: 'rol', id: 'id_rol' },
  { key: 'usuarios', table: 'usuario', id: 'id_usuario', map: mapUser, toSql: userToSql },
  { key: 'ciudades', table: 'ciudad', id: 'id_ciudad' },
  { key: 'categorias', table: 'categoria', id: 'id_categoria' },
  { key: 'vehiculos', table: 'vehiculo', id: 'id_vehiculo' },
  { key: 'sensores', table: 'sensor', id: 'id_sensor' },
  { key: 'rutas', table: 'ruta', id: 'id_ruta' },
  { key: 'envios', table: 'envio', id: 'id_envio' },
  { key: 'paquetes', table: 'paquete', id: 'id_paquete' },
  { key: 'seguimiento', table: 'seguimiento', id: 'id_seguimiento' },
  { key: 'contactos', table: 'contacto', id: 'id_contacto', map: mapContact, toSql: contactToSql },
];

function mapUser(row) {
  return {
    ...row,
    contrasenaHash: row.contrasena_hash,
    vehiculos: row.rango_vehiculos,
    aceptaTratamiento: Boolean(row.acepta_tratamiento),
    consentimientoFecha: row.consentimiento_fecha,
  };
}

export async function findUserById(id) {
  const [rows] = await pool.execute(
    `SELECT usuario.*, rol.nombre_rol
     FROM usuario
     JOIN rol ON rol.id_rol = usuario.id_rol
     WHERE usuario.id_usuario = ?
     LIMIT 1`,
    [id]
  );
  return rows[0] ? mapUser(rows[0]) : null;
}

function userToSql(user) {
  return {
    id_usuario: user.id_usuario,
    usuario: user.usuario,
    nombre: user.nombre,
    apellido: user.apellido,
    correo: user.correo,
    telefono: user.telefono,
    direccion: user.direccion,
    contrasena_hash: user.contrasenaHash,
    id_rol: user.id_rol,
    activo: user.activo,
    fecha_registro: user.fecha_registro,
    empresa: user.empresa,
    rango_vehiculos: user.vehiculos,
    acepta_tratamiento: user.aceptaTratamiento ? 1 : 0,
    consentimiento_fecha: toMysqlDateTime(user.consentimientoFecha),
  };
}

function mapContact(row) {
  return {
    ...row,
    id: row.id_contacto,
    aceptaTratamiento: Boolean(row.acepta_tratamiento),
    consentimientoFecha: row.consentimiento_fecha,
    creadoEn: row.creado_en,
  };
}

function contactToSql(contact) {
  return {
    id_contacto: contact.id,
    nombre: contact.nombre,
    empresa: contact.empresa,
    email: contact.email,
    vehiculos: contact.vehiculos,
    mensaje: contact.mensaje,
    acepta_tratamiento: contact.aceptaTratamiento ? 1 : 0,
    consentimiento_fecha: toMysqlDateTime(contact.consentimientoFecha),
    creado_en: toMysqlDateTime(contact.creadoEn),
  };
}

function toMysqlDateTime(value) {
  if (typeof value !== 'string' || !value) return value;
  if (!value.includes('T')) return value;
  return new Date(value).toISOString().slice(0, 19).replace('T', ' ');
}

async function loadDatabase(connection) {
  const data = {};
  await Promise.all(
    tables.map(async ({ key, table, id, map }) => {
      const [rows] = await connection.query(`SELECT * FROM \`${table}\` ORDER BY \`${id}\``);
      data[key] = map ? rows.map(map) : rows;
    })
  );
  return data;
}

export async function readDb() {
  return loadDatabase(pool);
}

function sameRow(left, right) {
  return JSON.stringify(left) === JSON.stringify(right);
}

async function persistChanges(connection, before, after) {
  for (const definition of tables) {
    const originalRows = new Map(
      before[definition.key].map((row) => [row[definition.id], row])
    );

    for (const row of after[definition.key]) {
      if (sameRow(originalRows.get(row[definition.id]), row)) continue;

      const sqlRow = definition.toSql ? definition.toSql(row) : row;
      const entries = Object.entries(sqlRow).filter(([, value]) => value !== undefined);
      const columns = entries.map(([column]) => `\`${column}\``);
      const placeholders = entries.map(() => '?').join(', ');
      const updates = columns
        .filter((column) => column !== `\`${definition.id}\``)
        .map((column) => `${column} = VALUES(${column})`)
        .join(', ');

      await connection.execute(
        `INSERT INTO \`${definition.table}\` (${columns.join(', ')})
         VALUES (${placeholders})
         ON DUPLICATE KEY UPDATE ${updates}`,
        entries.map(([, value]) => value)
      );
    }
  }
}

export function updateDb(mutator) {
  const operation = writeQueue.then(async () => {
    const connection = await pool.getConnection();
    let transactionStarted = false;
    try {
      await connection.beginTransaction();
      transactionStarted = true;
      const before = await loadDatabase(connection);
      const after = JSON.parse(JSON.stringify(before));
      const result = await mutator(after);
      await persistChanges(connection, before, after);
      await connection.commit();
      transactionStarted = false;
      return result;
    } catch (error) {
      if (transactionStarted) await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  });

  writeQueue = operation.catch(() => {});
  return operation;
}
