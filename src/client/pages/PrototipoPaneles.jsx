import { useMemo, useState } from 'react';
import {
  CATEGORIAS,
  CIUDADES,
  ENVIOS,
  ORIGEN_CALI,
  PARADAS_INICIALES,
  PARADAS_URBANAS,
  PREGUNTAS_AYUDA,
  RUTAS,
  TRAZA,
  USUARIOS,
  VEHICULOS,
  etiquetaEstado,
  sugerirRecorrido,
} from '../data/operacionDemo.js';

function Pill({ estado }) {
  return <span className={`status-pill pill-${estado}`}>{etiquetaEstado(estado)}</span>;
}

function Metricas() {
  const enRuta = VEHICULOS.filter((v) => v.estado === 'en_ruta').length;
  const entregados = ENVIOS.filter((e) => e.estado === 'entregado').length;
  const pendientes = ENVIOS.filter((e) => e.estado === 'pendiente').length;

  return (
    <section className="metrics-grid" aria-label="Indicadores del prototipo">
      <article className="flux-card metric-card">
        <h2>Vehículos en ruta</h2>
        <p className="metric-value">{enRuta}</p>
      </article>
      <article className="flux-card metric-card">
        <h2>Envíos entregados</h2>
        <p className="metric-value text-teal">{entregados}</p>
      </article>
      <article className="flux-card metric-card">
        <h2>Sin flota asignada</h2>
        <p className="metric-value text-amber">{pendientes}</p>
      </article>
      <article className="flux-card metric-card">
        <h2>Puntualidad demo</h2>
        <p className="metric-value text-accent">96%</p>
      </article>
    </section>
  );
}

export function PanelResumen() {
  return (
    <>
      <Metricas />
      <section className="flux-card table-card">
        <h2 className="card-title">Últimos envíos</h2>
        <TablaEnvios filas={ENVIOS.slice(0, 4)} />
      </section>
    </>
  );
}

export function PanelUsuarios() {
  const [rol, setRol] = useState('todos');
  const filas = USUARIOS.filter((usuario) => rol === 'todos' || usuario.rol === rol);

  return (
    <section className="flux-card table-card">
      <div className="table-toolbar">
        <h2 className="card-title">Usuarios por rol</h2>
        <label className="ops-filter">
          <span className="visually-hidden">Filtrar por rol</span>
          <select value={rol} onChange={(e) => setRol(e.target.value)}>
            <option value="todos">Todos los roles</option>
            <option value="administrador">Administrador</option>
            <option value="coordinador">Coordinador</option>
            <option value="conductor">Conductor</option>
            <option value="cliente">Cliente</option>
          </select>
        </label>
      </div>
      <div className="table-scroll">
        <table className="flux-table">
          <thead>
            <tr>
              <th>Nombre</th>
              <th>Correo</th>
              <th>Rol</th>
              <th>Estado</th>
            </tr>
          </thead>
          <tbody>
            {filas.map((usuario) => (
              <tr key={usuario.id}>
                <td><strong>{usuario.nombre}</strong></td>
                <td>{usuario.correo}</td>
                <td>{usuario.rol}</td>
                <td>
                  <span className={`status-pill ${usuario.activo ? 'pill-entregado' : 'pill-pendiente'}`}>
                    {usuario.activo ? 'Activo' : 'Inactivo'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="muted-note">{filas.length} registro{filas.length === 1 ? '' : 's'} en este filtro.</p>
    </section>
  );
}

export function PanelCatalogos() {
  return (
    <div className="ops-split">
      <section className="flux-card">
        <h2 className="card-title">Ciudades de cobertura</h2>
        <ul className="ops-list">
          {CIUDADES.map((ciudad) => (
            <li key={ciudad.id}>
              <strong>{ciudad.nombre}</strong>
              <span>{ciudad.departamento}</span>
            </li>
          ))}
        </ul>
      </section>
      <section className="flux-card">
        <h2 className="card-title">Categorías de paquete</h2>
        <ul className="ops-list">
          {CATEGORIAS.map((categoria) => (
            <li key={categoria.id}>
              <strong>{categoria.nombre}</strong>
              <span>{categoria.descripcion}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function TablaEnvios({ filas }) {
  if (filas.length === 0) {
    return <p className="empty-state">Ningún envío coincide con ese filtro.</p>;
  }

  return (
    <div className="table-scroll">
      <table className="flux-table">
        <thead>
          <tr>
            <th>Guía</th>
            <th>Cliente</th>
            <th>Ruta</th>
            <th>Vehículo</th>
            <th>Paquetes</th>
            <th>Estado</th>
          </tr>
        </thead>
        <tbody>
          {filas.map((envio) => (
            <tr key={envio.codigo}>
              <td><strong>{envio.codigo}</strong></td>
              <td>{envio.cliente}</td>
              <td>{envio.ruta}</td>
              <td>{envio.vehiculo}</td>
              <td>{envio.paquetes}</td>
              <td><Pill estado={envio.estado} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function PanelEnvios() {
  const [estado, setEstado] = useState('todos');
  const [texto, setTexto] = useState('');

  const filas = useMemo(() => {
    const q = texto.trim().toLowerCase();
    return ENVIOS.filter((envio) => {
      const coincideEstado = estado === 'todos' || envio.estado === estado;
      const coincideTexto = !q || `${envio.codigo} ${envio.cliente} ${envio.ruta}`.toLowerCase().includes(q);
      return coincideEstado && coincideTexto;
    });
  }, [estado, texto]);

  return (
    <section className="flux-card table-card">
      <div className="table-toolbar">
        <h2 className="card-title">Tablero de envíos</h2>
        <form className="search-form" onSubmit={(e) => e.preventDefault()}>
          <label htmlFor="buscar-envio" className="visually-hidden">Buscar guía, cliente o ruta</label>
          <input
            id="buscar-envio"
            type="search"
            value={texto}
            placeholder="Buscar guía o cliente..."
            onChange={(e) => setTexto(e.target.value)}
          />
          <select aria-label="Filtrar por estado" value={estado} onChange={(e) => setEstado(e.target.value)}>
            <option value="todos">Todos</option>
            <option value="pendiente">Pendiente</option>
            <option value="en_transito">En tránsito</option>
            <option value="entregado">Entregado</option>
          </select>
        </form>
      </div>
      <TablaEnvios filas={filas} />
    </section>
  );
}

export function PanelRutas() {
  return (
    <div className="ops-cards">
      {RUTAS.map((ruta) => (
        <article key={ruta.id} className="flux-card ops-route-card">
          <p className="eyebrow">{ruta.tipo}</p>
          <h2>{ruta.nombre}</h2>
          <p>{ruta.km} km · {Math.round(ruta.minutos / 60)} h {ruta.minutos % 60} min</p>
        </article>
      ))}
    </div>
  );
}

export function PanelFlota() {
  return (
    <div className="ops-cards">
      {VEHICULOS.map((vehiculo) => (
        <article key={vehiculo.placa} className="flux-card">
          <div className="ops-card-head">
            <h2>{vehiculo.placa}</h2>
            <Pill estado={vehiculo.estado} />
          </div>
          <p>{vehiculo.marca} · {vehiculo.anio}</p>
          <p>Capacidad {vehiculo.kg.toLocaleString('es-CO')} kg</p>
          <p>Conductor: {vehiculo.conductor}</p>
          <ul className="ops-tags">
            {vehiculo.sensores.map((sensor) => (
              <li key={sensor}>{sensor}</li>
            ))}
          </ul>
        </article>
      ))}
    </div>
  );
}

export function PanelIa() {
  const sugerencia = useMemo(
    () => sugerirRecorrido(ORIGEN_CALI, PARADAS_URBANAS),
    [],
  );

  return (
    <section className="flux-card">
      <h2 className="card-title">Orden sugerido desde {ORIGEN_CALI.nombre}</h2>
      <p>
        El prototipo calcula un recorrido voraz: en cada paso elige la parada más cercana.
        Sirve para explicar el módulo; un despacho real usaría tráfico y ventanas de entrega.
      </p>
      <ol className="ops-steps">
        {sugerencia.orden.map((parada, indice) => (
          <li key={parada.nombre}>
            <span className="ops-step-index">{indice + 1}</span>
            <div>
              <strong>{parada.nombre}</strong>
              <p>{parada.tramoKm} km desde el punto anterior · {parada.guias} guías</p>
            </div>
          </li>
        ))}
      </ol>
      <p className="ops-total">Recorrido estimado: <strong>{sugerencia.totalKm} km</strong></p>
    </section>
  );
}

export function PanelJornada() {
  return (
    <section className="flux-card">
      <p className="eyebrow">Vehículo FLX001 · Pedro Ramírez</p>
      <h2 className="card-title">Jornada en curso</h2>
      <p>Guía activa FLX-20260002, corredor Cali a Bogotá. El sensor GPS del vehículo está activo.</p>
      <ol className="ops-trace">
        {TRAZA.map((punto) => (
          <li key={punto.hora} className={`ops-trace-item is-${punto.tipo}`}>
            <time>{punto.hora}</time>
            <div>
              <strong>{punto.evento}</strong>
              <p>{punto.tipo === 'alerta' ? 'Requiere atención del coordinador' : 'Evento registrado por el sensor'}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function PanelParadas() {
  const [paradas, setParadas] = useState(PARADAS_INICIALES);

  const avanzar = (id) => {
    setParadas((lista) => lista.map((parada) => {
      if (parada.id === id && parada.estado === 'actual') {
        return { ...parada, estado: 'hecha' };
      }
      if (parada.estado === 'pendiente' && parada.id === id + 1) {
        return { ...parada, estado: 'actual' };
      }
      return parada;
    }));
  };

  const hechas = paradas.filter((p) => p.estado === 'hecha').length;

  return (
    <section className="flux-card">
      <div className="table-toolbar">
        <h2 className="card-title">Paradas del día</h2>
        <p className="muted-note">{hechas} de {paradas.length} registradas</p>
      </div>
      <ol className="ops-steps">
        {paradas.map((parada) => (
          <li key={parada.id}>
            <span className="ops-step-index">{parada.id}</span>
            <div className="ops-stop">
              <div>
                <strong>{parada.lugar}</strong>
                <p>{parada.guia} · {parada.nota}</p>
              </div>
              <Pill estado={parada.estado} />
              {parada.estado === 'actual' && (
                <button type="button" className="btn btn-sm btn-primary" onClick={() => avanzar(parada.id)}>
                  Marcar llegada
                </button>
              )}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function PanelMisEnvios() {
  const propios = ENVIOS.filter((envio) => envio.cliente === 'LogiCo SAS');

  return (
    <section className="flux-card table-card">
      <h2 className="card-title">Envíos de LogiCo SAS</h2>
      <p>Vista de cliente: solo aparecen las guías de esta empresa.</p>
      <TablaEnvios filas={propios} />
    </section>
  );
}

export function PanelRastreo() {
  return (
    <section className="flux-card">
      <p className="eyebrow">Guía FLX-20260002</p>
      <h2 className="card-title">Línea de seguimiento</h2>
      <p>Cliente María González · vehículo FLX002 · estado en tránsito.</p>
      <ol className="ops-trace">
        {TRAZA.map((punto) => (
          <li key={punto.hora}>
            <time>{punto.hora}</time>
            <strong>{punto.evento}</strong>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function PanelAyuda() {
  const [mensajes, setMensajes] = useState([
    {
      id: 'hola',
      autor: 'flux',
      texto: 'Hola, soy el asistente de demostración de FLUX. Elige una pregunta para ver cómo respondería el módulo.',
    },
  ]);

  const preguntar = (pregunta) => {
    setMensajes((lista) => [
      ...lista,
      { id: `${pregunta.id}-q`, autor: 'cliente', texto: pregunta.texto },
      { id: `${pregunta.id}-a`, autor: 'flux', texto: pregunta.respuesta },
    ]);
  };

  return (
    <section className="flux-card ops-chat">
      <h2 className="card-title">Asistente de envíos</h2>
      <div className="ops-chat-log" aria-live="polite">
        {mensajes.map((mensaje) => (
          <p key={mensaje.id} className={`ops-bubble is-${mensaje.autor}`}>
            {mensaje.texto}
          </p>
        ))}
      </div>
      <div className="ops-chips">
        {PREGUNTAS_AYUDA.map((pregunta) => (
          <button key={pregunta.id} type="button" className="btn btn-sm btn-outline" onClick={() => preguntar(pregunta)}>
            {pregunta.texto}
          </button>
        ))}
      </div>
    </section>
  );
}

const PANELES = {
  resumen: PanelResumen,
  usuarios: PanelUsuarios,
  catalogos: PanelCatalogos,
  envios: PanelEnvios,
  rutas: PanelRutas,
  flota: PanelFlota,
  ia: PanelIa,
  jornada: PanelJornada,
  parada: PanelParadas,
  'mis-envios': PanelMisEnvios,
  rastreo: PanelRastreo,
  ayuda: PanelAyuda,
};

export function PanelActivo({ panel }) {
  const Vista = PANELES[panel] || PanelResumen;
  return <Vista />;
}
