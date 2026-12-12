import { useCallback, useEffect, useState } from 'react';
import { Navigate, Link, useNavigate } from 'react-router-dom';
import { AlertIcon, CheckIcon } from '../components/Icons.jsx';
import { DashboardSkeleton, PageLoader, Spinner } from '../components/LoadingState.jsx';
import { useAuth } from '../hooks/useAuth.jsx';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';

const ROLE_LABELS = {
  administrador: 'Administrador',
  coordinador: 'Coordinador',
  conductor: 'Conductor',
  cliente: 'Cliente',
};

const ROLE_PANELS = {
  administrador: [
    { id: 'overview', label: 'Resumen' },
    { id: 'users', label: 'Usuarios' },
    { id: 'shipments', label: 'Envíos' },
    { id: 'fleet', label: 'Flota y sensores' },
    { id: 'routes', label: 'Rutas' },
  ],
  coordinador: [
    { id: 'overview', label: 'Resumen' },
    { id: 'shipments', label: 'Envíos' },
    { id: 'routes', label: 'Rutas' },
    { id: 'fleet', label: 'Flota y sensores' },
    { id: 'optimizer', label: 'Optimizar recorrido' },
  ],
  conductor: [
    { id: 'driver-shipments', label: 'Mi jornada' },
  ],
  cliente: [
    { id: 'client-shipments', label: 'Mis envíos' },
    { id: 'create-shipment', label: 'Crear envío' },
    { id: 'tracking', label: 'Rastrear envío' },
    { id: 'assistant', label: 'Asistente' },
  ],
};

const EMPTY_MENU = [];

const PANEL_ENDPOINTS = {
  overview: '/api/dashboard',
  users: '/api/usuarios',
  shipments: '/api/envios',
  'driver-shipments': '/api/envios',
  'client-shipments': '/api/envios',
  'create-shipment': '/api/envios',
  fleet: '/api/flota',
  routes: '/api/rutas',
  optimizer: '/api/rutas',
};

const INITIAL_SHIPMENT = {
  descripcionPaquete: '',
  pesoKg: '',
  idCategoria: '1',
  idRuta: '1',
  idVehiculo: '',
  idCliente: '7',
  observaciones: '',
};

async function requestJson(url, options = {}) {
  const response = await fetch(url, {
    credentials: 'same-origin',
    ...options,
    headers: {
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...options.headers,
    },
  });
  const body = await response.json();
  if (!response.ok) {
    const error = new Error(body.error || 'No se pudo completar la operación.');
    error.status = response.status;
    error.fields = body.fields || {};
    throw error;
  }
  return body;
}

function formatStatus(status) {
  return status.replaceAll('_', ' ');
}

function ShipmentTable({ shipments, canAdvance, onAdvance, updatingId }) {
  if (shipments.length === 0) {
    return <p className="empty-state">No hay envíos disponibles para este panel.</p>;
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
            <th>Estado</th>
            {canAdvance && <th>Acción</th>}
          </tr>
        </thead>
        <tbody>
          {shipments.map((shipment) => (
            <tr key={shipment.id_envio}>
              <td><strong>{shipment.codigo_envio}</strong></td>
              <td>{shipment.clienteNombre}</td>
              <td>{shipment.rutaNombre}</td>
              <td>{shipment.vehiculoPlaca}</td>
              <td>
                <span className={`status-pill pill-${shipment.estado}`}>
                  {formatStatus(shipment.estado)}
                </span>
              </td>
              {canAdvance && (
                <td>
                  {shipment.estado !== 'entregado' && (
                    <button
                      type="button"
                      className="btn btn-sm btn-outline"
                      disabled={updatingId === shipment.id_envio}
                      onClick={() => onAdvance(shipment)}
                    >
                      {updatingId === shipment.id_envio
                        ? 'Actualizando…'
                        : shipment.estado === 'pendiente'
                        ? 'Iniciar envío'
                        : 'Marcar entregado'}
                    </button>
                  )}
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function RoleDashboardPage() {
  const { user, loading: authLoading, logout, refreshSession } = useAuth();
  const navigate = useNavigate();
  const [panel, setPanel] = useState('');
  const [data, setData] = useState(null);
  const [loadingData, setLoadingData] = useState(false);
  const [error, setError] = useState('');
  const [updatingId, setUpdatingId] = useState(null);
  const [shipmentValues, setShipmentValues] = useState(INITIAL_SHIPMENT);
  const [shipmentStatus, setShipmentStatus] = useState({ type: 'idle', message: '' });
  const [shipmentErrors, setShipmentErrors] = useState({});
  const [trackingCode, setTrackingCode] = useState('');
  const [trackingResult, setTrackingResult] = useState(null);
  const [assistantQuestion, setAssistantQuestion] = useState('');
  const [assistantAnswer, setAssistantAnswer] = useState('');
  const [routeStops, setRouteStops] = useState([]);
  const [optimizedRoute, setOptimizedRoute] = useState(null);

  const role = user?.rol;
  const menu = ROLE_PANELS[role] || EMPTY_MENU;
  const activePanel = menu.find((item) => item.id === panel) || menu[0];

  useDocumentTitle(
    `${ROLE_LABELS[role] || 'Panel'} | FLUX Logistic`,
    `Panel de gestión FLUX para el rol ${ROLE_LABELS[role] || 'de usuario'}.`
  );

  useEffect(() => {
    if (user && menu.length > 0 && !menu.some((item) => item.id === panel)) {
      setPanel(menu[0].id);
    }
  }, [menu, panel, user]);

  const loadPanel = useCallback(async () => {
    const endpoint = PANEL_ENDPOINTS[panel];
    if (!user || !endpoint) return;

    setLoadingData(true);
    setError('');
    try {
      const result = await requestJson(endpoint);
      setData(result);
      if (panel === 'optimizer' && Array.isArray(result.ciudades)) {
        setRouteStops(result.ciudades.slice(0, 3).map((city) => String(city.id_ciudad)));
      }
    } catch (requestError) {
      if (requestError.status === 401) {
        await refreshSession();
        navigate('/login', { replace: true });
        return;
      }
      setError(requestError.message);
    } finally {
      setLoadingData(false);
    }
  }, [navigate, panel, refreshSession, user]);

  useEffect(() => {
    loadPanel();
  }, [loadPanel]);

  if (authLoading) return <PageLoader message="Verificando sesión..." />;
  if (!user) return <Navigate to="/login" replace />;
  if (!activePanel) {
    return (
      <main id="main-content" className="page-main">
        <div className="container">
          <div className="alert alert-error" role="alert">
            <AlertIcon />
            <span>El rol de esta cuenta no tiene un panel configurado.</span>
          </div>
        </div>
      </main>
    );
  }

  const handleLogout = async () => {
    if (await logout()) navigate('/login', { replace: true });
  };

  const handleAdvance = async (shipment) => {
    const nextState = shipment.estado === 'pendiente' ? 'en_transito' : 'entregado';
    setUpdatingId(shipment.id_envio);
    setError('');
    try {
      await requestJson(`/api/envios/${shipment.id_envio}/estado`, {
        method: 'PATCH',
        body: JSON.stringify({ estado: nextState }),
      });
      await loadPanel();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setUpdatingId(null);
    }
  };

  const handleShipmentChange = (event) => {
    const { name, value } = event.target;
    setShipmentValues((current) => ({ ...current, [name]: value }));
    setShipmentErrors((current) => ({ ...current, [name]: '' }));
  };

  const handleShipmentSubmit = async (event) => {
    event.preventDefault();
    setShipmentStatus({ type: 'loading', message: '' });
    setShipmentErrors({});
    try {
      const payload = { ...shipmentValues, pesoKg: Number(shipmentValues.pesoKg) };
      if (role === 'cliente') {
        delete payload.idCliente;
        delete payload.idVehiculo;
      }
      const result = await requestJson('/api/envios', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      setShipmentValues(INITIAL_SHIPMENT);
      setShipmentStatus({ type: 'success', message: result.message });
      await loadPanel();
    } catch (requestError) {
      setShipmentErrors(requestError.fields || {});
      setShipmentStatus({ type: 'error', message: requestError.message });
    }
  };

  const handleTracking = async (event) => {
    event.preventDefault();
    setTrackingResult(null);
    setError('');
    try {
      const result = await requestJson(`/api/tracking/${encodeURIComponent(trackingCode.trim())}`);
      setTrackingResult(result.envio);
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  const handleAssistant = async (event) => {
    event.preventDefault();
    setAssistantAnswer('');
    setError('');
    try {
      const result = await requestJson('/api/chatbot', {
        method: 'POST',
        body: JSON.stringify({ mensaje: assistantQuestion }),
      });
      setAssistantAnswer(result.respuesta);
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  const handleOptimize = async (event) => {
    event.preventDefault();
    setOptimizedRoute(null);
    setError('');
    try {
      const result = await requestJson('/api/rutas/optimizar', {
        method: 'POST',
        body: JSON.stringify({ paradas: routeStops }),
      });
      setOptimizedRoute(result);
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  const isShipmentForm = panel === 'create-shipment' ||
    (panel === 'shipments' && ['administrador', 'coordinador'].includes(role));

  return (
    <div className="ops-shell">
      <aside className="ops-side">
        <Link className="ops-brand" to="/">FLUX <span>Logistic</span></Link>
        <p className="ops-kicker">{ROLE_LABELS[role]}</p>
        <nav aria-label={`Paneles de ${ROLE_LABELS[role]}`}>
          <ul className="ops-menu">
            {menu.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  className={panel === item.id ? 'is-active' : ''}
                  aria-current={panel === item.id ? 'page' : undefined}
                  onClick={() => {
                    setPanel(item.id);
                    setData(null);
                    setError('');
                  }}
                >
                  {item.label}
                </button>
              </li>
            ))}
          </ul>
        </nav>
        <Link className="ops-back" to="/">Volver al sitio</Link>
      </aside>

      <main id="main-content" className="ops-main">
        <header className="ops-top">
          <div>
            <p className="eyebrow">{ROLE_LABELS[role]} · {user.empresa}</p>
            <h1>{activePanel.label}</h1>
            <p>{user.nombre}</p>
          </div>
          <button type="button" className="btn btn-sm btn-danger-outline" onClick={handleLogout}>
            Cerrar sesión
          </button>
        </header>

        {error && (
          <div className="alert alert-error" role="alert">
            <AlertIcon />
            <span>{error}</span>
            <button type="button" className="btn btn-sm btn-outline" onClick={loadPanel}>
              Reintentar
            </button>
          </div>
        )}

        {loadingData && !data ? (
          <DashboardSkeleton />
        ) : (
          <>
            {panel === 'overview' && data?.kpis && (
              <>
                <section className="metrics-grid" aria-label="Resumen de operación">
                  {[
                    ['Envíos', data.kpis.totalEnvios],
                    ['En tránsito', data.kpis.enTransito],
                    ['Entregados', data.kpis.entregados],
                    ['Vehículos', data.kpis.totalVehiculos],
                  ].map(([label, value]) => (
                    <article className="flux-card metric-card" key={label}>
                      <h2>{label}</h2>
                      <p className="metric-value">{value}</p>
                    </article>
                  ))}
                </section>
                <section className="flux-card table-card">
                  <h2 className="card-title">Envíos recientes</h2>
                  <ShipmentTable shipments={data.enviosRecientes || []} />
                </section>
              </>
            )}

            {(panel === 'shipments' || panel === 'driver-shipments' || panel === 'client-shipments') && (
              <section className="flux-card table-card">
                <div className="table-toolbar">
                  <h2 className="card-title">
                    {role === 'conductor' ? 'Envíos asignados a mi vehículo' : role === 'cliente' ? 'Mis envíos' : 'Envíos'}
                  </h2>
                  <button type="button" className="btn btn-sm btn-outline" onClick={loadPanel}>
                    Actualizar
                  </button>
                </div>
                <ShipmentTable
                  shipments={data?.envios || []}
                  canAdvance={role === 'conductor' || role === 'coordinador'}
                  onAdvance={handleAdvance}
                  updatingId={updatingId}
                />
              </section>
            )}

            {isShipmentForm && (
              <section className="flux-card form-card" aria-labelledby="create-shipment-title">
                <h2 id="create-shipment-title" className="card-title">
                  {role === 'cliente' ? 'Crear una solicitud de envío' : 'Registrar envío'}
                </h2>
                {shipmentStatus.message && (
                  <div className={`alert alert-${shipmentStatus.type === 'success' ? 'success' : 'error'}`} role={shipmentStatus.type === 'success' ? 'status' : 'alert'}>
                    {shipmentStatus.type === 'success' ? <CheckIcon /> : <AlertIcon />}
                    <span>{shipmentStatus.message}</span>
                  </div>
                )}
                <form className="flux-form flux-form-grid" onSubmit={handleShipmentSubmit}>
                  <div className="field-group">
                    <label htmlFor="shipment-description">Descripción del paquete</label>
                    <input
                      id="shipment-description"
                      name="descripcionPaquete"
                      value={shipmentValues.descripcionPaquete}
                      onChange={handleShipmentChange}
                      minLength={3}
                      maxLength={200}
                      required
                      aria-invalid={Boolean(shipmentErrors.descripcionPaquete)}
                    />
                    {shipmentErrors.descripcionPaquete && <p className="field-error">{shipmentErrors.descripcionPaquete}</p>}
                  </div>
                  <div className="field-group">
                    <label htmlFor="shipment-weight">Peso en kg</label>
                    <input
                      id="shipment-weight"
                      type="number"
                      name="pesoKg"
                      value={shipmentValues.pesoKg}
                      onChange={handleShipmentChange}
                      min="0.1"
                      max="5000"
                      step="0.1"
                      required
                      aria-invalid={Boolean(shipmentErrors.pesoKg)}
                    />
                    {shipmentErrors.pesoKg && <p className="field-error">{shipmentErrors.pesoKg}</p>}
                  </div>
                  <div className="field-group">
                    <label htmlFor="shipment-category">Categoría</label>
                    <select id="shipment-category" name="idCategoria" value={shipmentValues.idCategoria} onChange={handleShipmentChange}>
                      {(data?.catalogos?.categorias || []).map((category) => (
                        <option key={category.id_categoria} value={category.id_categoria}>{category.nombre}</option>
                      ))}
                    </select>
                  </div>
                  <div className="field-group">
                    <label htmlFor="shipment-route">Ruta</label>
                    <select id="shipment-route" name="idRuta" value={shipmentValues.idRuta} onChange={handleShipmentChange}>
                      {(data?.catalogos?.rutas || []).map((route) => (
                        <option key={route.id_ruta} value={route.id_ruta}>{route.nombre_ruta}</option>
                      ))}
                    </select>
                  </div>
                  {['administrador', 'coordinador'].includes(role) && (
                    <>
                      <div className="field-group">
                        <label htmlFor="shipment-client">Cliente</label>
                        <select id="shipment-client" name="idCliente" value={shipmentValues.idCliente} onChange={handleShipmentChange}>
                          {(data?.catalogos?.clientes || []).map((client) => (
                            <option key={client.id_usuario} value={client.id_usuario}>{client.nombre} · {client.email}</option>
                          ))}
                        </select>
                        {shipmentErrors.idCliente && <p className="field-error">{shipmentErrors.idCliente}</p>}
                      </div>
                      <div className="field-group">
                        <label htmlFor="shipment-vehicle">Vehículo (opcional)</label>
                        <select id="shipment-vehicle" name="idVehiculo" value={shipmentValues.idVehiculo} onChange={handleShipmentChange}>
                          <option value="">Sin asignar</option>
                          {(data?.catalogos?.vehiculos || [])
                            .filter((vehicle) => vehicle.estado === 'disponible')
                            .map((vehicle) => (
                              <option key={vehicle.id_vehiculo} value={vehicle.id_vehiculo}>{vehicle.placa}</option>
                            ))}
                        </select>
                        {shipmentErrors.idVehiculo && <p className="field-error">{shipmentErrors.idVehiculo}</p>}
                      </div>
                    </>
                  )}
                  <div className="field-group span-full">
                    <label htmlFor="shipment-notes">Observaciones</label>
                    <textarea
                      id="shipment-notes"
                      name="observaciones"
                      value={shipmentValues.observaciones}
                      onChange={handleShipmentChange}
                      maxLength={250}
                      rows={3}
                    />
                  </div>
                  <div className="form-submit-row span-full">
                    <button className="btn btn-primary" type="submit" disabled={shipmentStatus.type === 'loading'}>
                      {shipmentStatus.type === 'loading' ? <Spinner label="Guardando envío..." /> : 'Guardar envío'}
                    </button>
                  </div>
                </form>
              </section>
            )}

            {panel === 'users' && (
              <section className="flux-card table-card">
                <h2 className="card-title">Usuarios registrados</h2>
                <div className="table-scroll">
                  <table className="flux-table">
                    <thead><tr><th>Nombre</th><th>Correo</th><th>Empresa</th><th>Rol</th></tr></thead>
                    <tbody>
                      {(data?.usuarios || []).map((item) => (
                        <tr key={item.id_usuario}>
                          <td>{item.nombre}</td><td>{item.email}</td><td>{item.empresa}</td><td>{ROLE_LABELS[item.rol]}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            )}

            {panel === 'fleet' && (
              <section className="ops-cards" aria-label="Flota y sensores">
                {(data?.flota || []).map((vehicle) => (
                  <article className="flux-card" key={vehicle.id_vehiculo}>
                    <div className="ops-card-head">
                      <h2>{vehicle.placa}</h2>
                      <span className={`status-pill pill-${vehicle.estado}`}>{formatStatus(vehicle.estado)}</span>
                    </div>
                    <p>{vehicle.marca} {vehicle.modelo} · {vehicle.anio}</p>
                    <p>Conductor: {vehicle.conductorNombre}</p>
                    <ul className="ops-tags">
                      {vehicle.sensores.map((sensor) => <li key={sensor.id_sensor}>{sensor.tipo}: {sensor.estado}</li>)}
                    </ul>
                  </article>
                ))}
              </section>
            )}

            {panel === 'routes' && (
              <section className="ops-cards" aria-label="Rutas registradas">
                {(data?.rutas || []).map((route) => (
                  <article className="flux-card ops-route-card" key={route.id_ruta}>
                    <p className="eyebrow">{route.tipo}</p>
                    <h2>{route.nombre_ruta}</h2>
                    <p>{route.distancia_km} km · {route.tiempo_estimado} min</p>
                  </article>
                ))}
              </section>
            )}

            {panel === 'optimizer' && (
              <section className="flux-card">
                <h2 className="card-title">Selecciona origen y paradas</h2>
                <form className="flux-form" onSubmit={handleOptimize}>
                  <div className="field-group">
                    <label htmlFor="optimizer-stops">Ciudades (mínimo tres)</label>
                    <select
                      id="optimizer-stops"
                      multiple
                      value={routeStops}
                      onChange={(event) => setRouteStops(Array.from(event.target.selectedOptions, (option) => option.value))}
                      size={Math.min(data?.ciudades?.length || 4, 8)}
                    >
                      {(data?.ciudades || []).map((city) => (
                        <option key={city.id_ciudad} value={city.id_ciudad}>{city.nombre_ciudad}</option>
                      ))}
                    </select>
                  </div>
                  <button className="btn btn-primary" type="submit">Calcular recorrido</button>
                </form>
                {optimizedRoute && (
                  <div className="alert alert-success" role="status">
                    <p>Recorrido propuesto: {optimizedRoute.ordenOptimo.map((city) => city.nombre_ciudad).join(' → ')}</p>
                    <p>{optimizedRoute.distanciaOptimaKm} km · ahorro {optimizedRoute.ahorroPct}% frente al orden elegido.</p>
                  </div>
                )}
              </section>
            )}

            {panel === 'tracking' && (
              <section className="flux-card">
                <h2 className="card-title">Rastrear una guía</h2>
                <form className="search-form" onSubmit={handleTracking}>
                  <label className="visually-hidden" htmlFor="tracking-code">Código de envío</label>
                  <input id="tracking-code" value={trackingCode} onChange={(event) => setTrackingCode(event.target.value)} placeholder="FLX-20260001" required />
                  <button type="submit" className="btn btn-primary">Consultar</button>
                </form>
                {trackingResult && (
                  <div className="alert alert-success" role="status">
                    <p><strong>{trackingResult.codigo_envio}</strong> · {trackingResult.rutaNombre} · {formatStatus(trackingResult.estado)}</p>
                    <ol className="ops-trace">
                      {trackingResult.eventos.map((item) => (
                        <li key={item.id_seguimiento}><time>{item.fecha_hora}</time><strong>{item.descripcion_evento}</strong></li>
                      ))}
                    </ol>
                  </div>
                )}
              </section>
            )}

            {panel === 'assistant' && (
              <section className="flux-card">
                <h2 className="card-title">Asistente de envíos</h2>
                <form className="search-form" onSubmit={handleAssistant}>
                  <label className="visually-hidden" htmlFor="assistant-question">Pregunta</label>
                  <input id="assistant-question" value={assistantQuestion} onChange={(event) => setAssistantQuestion(event.target.value)} maxLength={300} required />
                  <button type="submit" className="btn btn-primary">Preguntar</button>
                </form>
                {assistantAnswer && <p className="ops-bubble" role="status">{assistantAnswer}</p>}
              </section>
            )}
          </>
        )}
      </main>
    </div>
  );
}
