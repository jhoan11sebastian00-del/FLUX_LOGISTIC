/**
 * Datos de demostración tomados del modelo relacional (BD_FLUX.sql).
 * El prototipo no consulta MySQL: muestra las mismas entidades en pantalla.
 */

export const ROLES = [
  {
    id: 'administrador',
    nombre: 'Administrador',
    persona: 'Jhoan Contreras',
    resumen: 'Ve usuarios, catálogos y el pulso de toda la operación.',
  },
  {
    id: 'coordinador',
    nombre: 'Coordinador',
    persona: 'Laura Ospina',
    resumen: 'Arma envíos, asigna flota y revisa la ruta sugerida.',
  },
  {
    id: 'conductor',
    nombre: 'Conductor',
    persona: 'Pedro Ramírez',
    resumen: 'Sigue su jornada y marca cada parada.',
  },
  {
    id: 'cliente',
    nombre: 'Cliente',
    persona: 'LogiCo SAS',
    resumen: 'Consulta sus envíos y el rastro de cada paquete.',
  },
];

export const MENUS = {
  administrador: [
    { id: 'resumen', label: 'Resumen' },
    { id: 'usuarios', label: 'Usuarios' },
    { id: 'catalogos', label: 'Ciudades y categorías' },
  ],
  coordinador: [
    { id: 'envios', label: 'Envíos' },
    { id: 'rutas', label: 'Rutas' },
    { id: 'flota', label: 'Flota y sensores' },
    { id: 'ia', label: 'Ruta sugerida' },
  ],
  conductor: [
    { id: 'jornada', label: 'Mi jornada' },
    { id: 'parada', label: 'Paradas del día' },
  ],
  cliente: [
    { id: 'mis-envios', label: 'Mis envíos' },
    { id: 'rastreo', label: 'Rastreo' },
    { id: 'ayuda', label: 'Asistente' },
  ],
};

export const USUARIOS = [
  { id: 1, nombre: 'Jhoan Contreras Tello', correo: 'jhoan@flux.co', rol: 'administrador', activo: true },
  { id: 2, nombre: 'Laura Ospina Ríos', correo: 'laura.ospina@flux.co', rol: 'coordinador', activo: true },
  { id: 3, nombre: 'Carlos Mejía Vargas', correo: 'carlos.mejia@flux.co', rol: 'coordinador', activo: true },
  { id: 4, nombre: 'Pedro Ramírez Silva', correo: 'pedro.ramirez@flux.co', rol: 'conductor', activo: true },
  { id: 5, nombre: 'Andrés Torres Lozano', correo: 'andres.torres@flux.co', rol: 'conductor', activo: true },
  { id: 6, nombre: 'Sofía Moreno Castro', correo: 'sofia.moreno@flux.co', rol: 'conductor', activo: true },
  { id: 7, nombre: 'LogiCo SAS', correo: 'logico@empresa.co', rol: 'cliente', activo: true },
  { id: 8, nombre: 'María González Pava', correo: 'maria.gp@gmail.com', rol: 'cliente', activo: true },
  { id: 9, nombre: 'Juanita Pérez Valencia', correo: 'juanita.perez@gmail.com', rol: 'cliente', activo: true },
  { id: 10, nombre: 'Fernando Díaz Montoya', correo: 'fdiaz@hotmail.com', rol: 'cliente', activo: false },
];

export const CIUDADES = [
  { id: 1, nombre: 'Cali', departamento: 'Valle del Cauca' },
  { id: 2, nombre: 'Bogotá', departamento: 'Cundinamarca' },
  { id: 3, nombre: 'Medellín', departamento: 'Antioquia' },
  { id: 4, nombre: 'Buenaventura', departamento: 'Valle del Cauca' },
  { id: 5, nombre: 'Palmira', departamento: 'Valle del Cauca' },
  { id: 6, nombre: 'Buga', departamento: 'Valle del Cauca' },
  { id: 7, nombre: 'Tuluá', departamento: 'Valle del Cauca' },
  { id: 8, nombre: 'Manizales', departamento: 'Caldas' },
];

export const CATEGORIAS = [
  { id: 1, nombre: 'Electrónica', descripcion: 'Computadores, celulares y accesorios' },
  { id: 2, nombre: 'Documentos', descripcion: 'Papeles y contratos' },
  { id: 3, nombre: 'Alimentos', descripcion: 'Comida y productos perecederos' },
  { id: 4, nombre: 'Ropa', descripcion: 'Prendas y accesorios' },
  { id: 5, nombre: 'Industrial', descripcion: 'Piezas y equipos' },
  { id: 6, nombre: 'Farmacéutico', descripcion: 'Medicamentos' },
];

export const RUTAS = [
  { id: 1, nombre: 'Cali a Bogotá', tipo: 'interurbana', km: 465, minutos: 480 },
  { id: 2, nombre: 'Cali a Medellín', tipo: 'interurbana', km: 425, minutos: 450 },
  { id: 3, nombre: 'Cali a Buenaventura', tipo: 'interurbana', km: 95, minutos: 120 },
  { id: 4, nombre: 'Cali a Palmira', tipo: 'urbana', km: 25, minutos: 35 },
  { id: 7, nombre: 'Cali a Manizales', tipo: 'interurbana', km: 185, minutos: 210 },
  { id: 8, nombre: 'Bogotá a Medellín', tipo: 'interurbana', km: 415, minutos: 440 },
];

export const ENVIOS = [
  { codigo: 'FLX-20260001', cliente: 'LogiCo SAS', ruta: 'Cali a Palmira', vehiculo: 'FLX001', estado: 'entregado', paquetes: 2 },
  { codigo: 'FLX-20260006', cliente: 'María González', ruta: 'Cali a Buenaventura', vehiculo: 'FLX001', estado: 'entregado', paquetes: 1 },
  { codigo: 'FLX-20260002', cliente: 'María González', ruta: 'Cali a Bogotá', vehiculo: 'FLX002', estado: 'en_transito', paquetes: 2 },
  { codigo: 'FLX-20260003', cliente: 'Juanita Pérez', ruta: 'Cali a Medellín', vehiculo: 'FLX003', estado: 'en_transito', paquetes: 2 },
  { codigo: 'FLX-20260004', cliente: 'Fernando Díaz', ruta: 'Cali a Bogotá', vehiculo: 'Sin asignar', estado: 'pendiente', paquetes: 1 },
  { codigo: 'FLX-20260005', cliente: 'LogiCo SAS', ruta: 'Cali a Manizales', vehiculo: 'Sin asignar', estado: 'pendiente', paquetes: 1 },
];

export const VEHICULOS = [
  { placa: 'FLX001', marca: 'Chevrolet NHR', anio: 2022, kg: 2500, estado: 'disponible', conductor: 'Pedro Ramírez', sensores: ['GPS activo', 'Temperatura activa'] },
  { placa: 'FLX002', marca: 'Hino 300', anio: 2021, kg: 4000, estado: 'en_ruta', conductor: 'Andrés Torres', sensores: ['GPS activo'] },
  { placa: 'FLX003', marca: 'JAC N75', anio: 2023, kg: 3500, estado: 'en_ruta', conductor: 'Sofía Moreno', sensores: ['GPS activo', 'Acelerómetro activo'] },
  { placa: 'FLX004', marca: 'Foton Aumark', anio: 2020, kg: 5000, estado: 'mantenimiento', conductor: 'Sin conductor', sensores: ['GPS en falla'] },
  { placa: 'FLX005', marca: 'Chevrolet N300', anio: 2023, kg: 1500, estado: 'disponible', conductor: 'Sin conductor', sensores: ['GPS activo'] },
];

export const TRAZA = [
  { hora: '09:35', evento: 'Recogida en Cali', tipo: 'recogida' },
  { hora: '10:15', evento: 'Pasando por Palmira', tipo: 'posicion' },
  { hora: '12:00', evento: 'Pasando por Buga', tipo: 'posicion' },
  { hora: '14:30', evento: 'Llegando a Armenia', tipo: 'posicion' },
  { hora: '16:00', evento: 'Alerta: tráfico en el corredor', tipo: 'alerta' },
];

export const PARADAS_INICIALES = [
  { id: 1, lugar: 'Bodega norte · Cali', guia: 'FLX-20260002', nota: 'Documentos y caja de ropa', estado: 'hecha' },
  { id: 2, lugar: 'Peaje Palmira', guia: 'Control', nota: 'Paso registrado', estado: 'hecha' },
  { id: 3, lugar: 'Corredor Buga', guia: 'En curso', nota: 'Alerta de tráfico', estado: 'actual' },
  { id: 4, lugar: 'Entrega · Bogotá', guia: 'FLX-20260002', nota: 'Ventana 16:00 a 18:00', estado: 'pendiente' },
];

/** Paradas urbanas de ejemplo para el módulo de ruta sugerida. */
export const ORIGEN_CALI = { nombre: 'Bodega FLUX · Cali', lat: 3.4516, lng: -76.532 };

export const PARADAS_URBANAS = [
  { nombre: 'Chapinero · Bogotá', lat: 4.648, lng: -74.063, guias: 4 },
  { nombre: 'Palmira centro', lat: 3.5394, lng: -76.303, guias: 3 },
  { nombre: 'Buenaventura puerto', lat: 3.8801, lng: -77.031, guias: 2 },
  { nombre: 'Buga', lat: 3.9007, lng: -76.302, guias: 2 },
  { nombre: 'Tuluá', lat: 4.0847, lng: -76.195, guias: 1 },
];

export const PREGUNTAS_AYUDA = [
  {
    id: 'donde',
    texto: '¿Dónde va mi envío FLX-20260002?',
    respuesta: 'Va en tránsito por el corredor Cali–Bogotá, a cargo del vehículo FLX002. El último evento es una alerta de tráfico cerca de Armenia.',
  },
  {
    id: 'cuando',
    texto: '¿Cuándo llega el pendiente FLX-20260005?',
    respuesta: 'Aún no tiene vehículo. La ventana estimada es el 2 de junio. Un coordinador debe asignar flota antes del despacho.',
  },
  {
    id: 'ahorro',
    texto: '¿La ruta sugerida ahorra combustible?',
    respuesta: 'En este prototipo la sugerencia ordena paradas por cercanía (vecino más próximo). El plan de negocio estima un ahorro de referencia cercano al 28 % cuando el módulo se conecte a tráfico real.',
  },
];

function aRadianes(grados) {
  return (grados * Math.PI) / 180;
}

/** Distancia aproximada en kilómetros entre dos puntos. */
export function distanciaKm(a, b) {
  const radio = 6371;
  const dLat = aRadianes(b.lat - a.lat);
  const dLng = aRadianes(b.lng - a.lng);
  const lat1 = aRadianes(a.lat);
  const lat2 = aRadianes(b.lat);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 2 * radio * Math.asin(Math.sqrt(h));
}

/**
 * Prototipo del módulo de optimización.
 * Recorre las paradas eligiendo siempre la más cercana a la posición actual.
 * No es un solver de producción: muestra la idea del módulo con datos locales.
 */
export function sugerirRecorrido(origen, paradas) {
  const pendientes = paradas.map((parada) => ({ ...parada }));
  const orden = [];
  let actual = origen;

  while (pendientes.length > 0) {
    let indiceMejor = 0;
    let menor = Infinity;

    pendientes.forEach((parada, indice) => {
      const tramo = distanciaKm(actual, parada);
      if (tramo < menor) {
        menor = tramo;
        indiceMejor = indice;
      }
    });

    const siguiente = pendientes.splice(indiceMejor, 1)[0];
    orden.push({ ...siguiente, tramoKm: Math.round(menor) });
    actual = siguiente;
  }

  const totalKm = orden.reduce((suma, parada) => suma + parada.tramoKm, 0);
  return { orden, totalKm };
}

export function etiquetaEstado(estado) {
  const mapa = {
    entregado: 'Entregado',
    en_transito: 'En tránsito',
    pendiente: 'Pendiente',
    disponible: 'Disponible',
    en_ruta: 'En ruta',
    mantenimiento: 'Mantenimiento',
    hecha: 'Hecha',
    actual: 'Ahora',
  };
  return mapa[estado] || estado;
}
