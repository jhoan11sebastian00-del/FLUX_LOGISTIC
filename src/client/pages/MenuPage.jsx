import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { AlertIcon, CheckIcon } from '../components/Icons.jsx';
import { DashboardSkeleton, PageLoader, Spinner } from '../components/LoadingState.jsx';
import { useAuth } from '../hooks/useAuth.jsx';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';

const PLATE_REGEX = /^[A-Z]{3}-\d{3}$/;

const INITIAL_ROUTE_FORM = {
  placa: '',
  conductor: '',
  zona: '',
  totalEntregas: '15',
};

function validateRouteForm(values) {
  const errors = {};
  if (!PLATE_REGEX.test(values.placa.trim().toUpperCase())) {
    errors.placa = 'Formato requerido: ABC-123.';
  }
  if (values.conductor.trim().length < 3) {
    errors.conductor = 'Ingresa el nombre del conductor.';
  }
  if (values.zona.trim().length < 3) {
    errors.zona = 'Especifica ciudad y zona.';
  }
  const num = Number.parseInt(values.totalEntregas, 10);
  if (!Number.isInteger(num) || num < 1 || num > 200) {
    errors.totalEntregas = 'Debe ser entre 1 y 200.';
  }
  return errors;
}

export default function MenuPage() {
  useDocumentTitle(
    'Panel de Control Pyme | FLUX Logistic',
    'Panel operativo de rutas, vehículos activos y entregas en tiempo real de FLUX Logistic.'
  );

  const { user, loading: authLoading, logout, refreshSession } = useAuth();
  const navigate = useNavigate();
  const formId = useId();
  const routeFormRef = useRef(null);

  const [resumen, setResumen] = useState(null);
  const [rutas, setRutas] = useState([]);
  const [loadingData, setLoadingData] = useState(true);
  const [dataError, setDataError] = useState('');

  const [filtroEstado, setFiltroEstado] = useState('Todos');
  const [busqueda, setBusqueda] = useState('');
  const [updatingId, setUpdatingId] = useState(null);

  const [formValues, setFormValues] = useState(INITIAL_ROUTE_FORM);
  const [formTouched, setFormTouched] = useState({});
  const [formErrors, setFormErrors] = useState({});
  const [formStatus, setFormStatus] = useState({ type: 'idle', message: '' });

  const fetchRutas = useCallback(async (estado = 'Todos', query = '') => {
    setLoadingData(true);
    setDataError('');
    try {
      const params = new URLSearchParams();
      if (estado !== 'Todos') params.set('estado', estado);
      if (query.trim()) params.set('q', query.trim());

      const res = await fetch(`/api/rutas?${params.toString()}`, {
        credentials: 'same-origin',
      });

      if (res.status === 401) {
        await refreshSession();
        navigate('/login', { replace: true });
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        setDataError(data.error || 'No se pudieron cargar las rutas.');
        return;
      }

      setResumen(data.resumen);
      setRutas(data.rutas || []);
    } catch {
      setDataError('Error de conexión al consultar las rutas del servidor.');
    } finally {
      setLoadingData(false);
    }
  }, [navigate, refreshSession]);

  useEffect(() => {
    if (user) {
      fetchRutas(filtroEstado, busqueda);
    }
  }, [user, filtroEstado, fetchRutas]);

  if (authLoading) {
    return <PageLoader message="Cargando panel de control..." />;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchRutas(filtroEstado, busqueda);
  };

  const handleAdvanceRoute = async (id) => {
    setUpdatingId(id);
    try {
      const res = await fetch(`/api/rutas/${id}`, {
        method: 'PATCH',
        credentials: 'same-origin',
      });
      const data = await res.json();
      if (!res.ok) {
        setDataError(data.error || 'No se pudo actualizar el estado de la ruta.');
        return;
      }
      await fetchRutas(filtroEstado, busqueda);
    } catch {
      setDataError('Error de conexión al actualizar el estado de la ruta.');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleRouteChange = (e) => {
    const { name, value } = e.target;
    const formatted = name === 'placa' ? value.toUpperCase() : value;
    const next = { ...formValues, [name]: formatted };
    setFormValues(next);

    if (formErrors[name]) {
      const reval = validateRouteForm(next);
      setFormErrors((prev) => ({ ...prev, [name]: reval[name] || '' }));
    }
  };

  const handleRouteBlur = (e) => {
    const { name } = e.target;
    setFormTouched((prev) => ({ ...prev, [name]: true }));
    const errs = validateRouteForm(formValues);
    setFormErrors((prev) => ({ ...prev, [name]: errs[name] || '' }));
  };

  const handleCreateRoute = async (e) => {
    e.preventDefault();
    const errs = validateRouteForm(formValues);
    setFormTouched({ placa: true, conductor: true, zona: true, totalEntregas: true });

    if (Object.keys(errs).length > 0) {
      setFormErrors(errs);
      setFormStatus({ type: 'error', message: 'Revisa los campos del nuevo despacho.' });
      const firstKey = Object.keys(errs)[0];
      routeFormRef.current?.querySelector(`[name="${firstKey}"]`)?.focus();
      return;
    }

    setFormStatus({ type: 'loading', message: '' });
    setFormErrors({});

    try {
      const res = await fetch('/api/rutas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify(formValues),
      });
      const data = await res.json();

      if (!res.ok) {
        if (data.fields) setFormErrors(data.fields);
        setFormStatus({ type: 'error', message: data.error || 'No se pudo crear el despacho.' });
        return;
      }

      setFormValues(INITIAL_ROUTE_FORM);
      setFormTouched({});
      setFormStatus({ type: 'success', message: data.message });
      await fetchRutas(filtroEstado, busqueda);
    } catch {
      setFormStatus({ type: 'error', message: 'Error de red al guardar el despacho.' });
    }
  };

  const handleLogout = async () => {
    const closed = await logout();
    if (closed) navigate('/login');
  };

  return (
    <main id="main-content" className="page-main">
      <div className="container">
        <header className="dashboard-header">
          <div>
            <span className="eyebrow">Sesión Activa · {user.rol === 'conductor' ? 'Conductor' : 'Administrador'}</span>
            <h1>Panel de Control — {user.empresa || 'FLUX Logistic'}</h1>
            <p className="muted-note">Operador: {user.nombre}</p>
          </div>
          <button type="button" className="btn btn-danger-outline" onClick={handleLogout}>
            Cerrar Sesión
          </button>
        </header>

        {dataError ? (
          <div className="flux-card error-card" role="alert">
            <p>{dataError}</p>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => fetchRutas(filtroEstado, busqueda)}
            >
              Reintentar
            </button>
          </div>
        ) : loadingData && !resumen ? (
          <DashboardSkeleton />
        ) : (
          <>
            {/* MÉTRICAS */}
            <section className="metrics-grid" aria-label="Resumen operativo">
              <article className="flux-card metric-card">
                <h2>Vehículos En Ruta</h2>
                <p className="metric-value">{resumen?.vehiculosActivos ?? 0}</p>
              </article>
              <article className="flux-card metric-card">
                <h2>Entregas Hoy</h2>
                <p className="metric-value text-teal">{resumen?.entregasHoy ?? 0}</p>
              </article>
              <article className="flux-card metric-card">
                <h2>Ahorro Estimado</h2>
                <p className="metric-value text-amber">{resumen?.ahorroEstimado ?? '-28%'}</p>
              </article>
              <article className="flux-card metric-card">
                <h2>Puntualidad</h2>
                <p className="metric-value text-accent">{resumen?.puntualidad ?? '96%'}</p>
              </article>
            </section>

            {/* NUEVO DESPACHO + TABLA */}
            <div className="dashboard-grid">
              <section className="flux-card form-card" aria-labelledby="new-route-title">
                <h2 id="new-route-title" className="card-title">Asignar Nuevo Despacho</h2>

                {formStatus.type === 'success' && (
                  <div className="alert alert-success" role="status">
                    <CheckIcon />
                    <span>{formStatus.message}</span>
                  </div>
                )}
                {formStatus.type === 'error' && formStatus.message && (
                  <div className="alert alert-error" role="alert">
                    <AlertIcon />
                    <span>{formStatus.message}</span>
                  </div>
                )}

                <form ref={routeFormRef} className="flux-form" onSubmit={handleCreateRoute} noValidate>
                  <div className="field-group">
                    <label htmlFor={`${formId}-placa`}>
                      Placa Vehículo <span className="req" aria-hidden="true">*</span>
                    </label>
                    <input
                      id={`${formId}-placa`}
                      type="text"
                      name="placa"
                      value={formValues.placa}
                      onChange={handleRouteChange}
                      onBlur={handleRouteBlur}
                      placeholder="KLM-456"
                      pattern="[A-Za-z]{3}-\d{3}"
                      required
                      aria-invalid={Boolean(formTouched.placa && formErrors.placa)}
                    />
                    {formTouched.placa && formErrors.placa && (
                      <p className="field-error">{formErrors.placa}</p>
                    )}
                  </div>

                  <div className="field-group">
                    <label htmlFor={`${formId}-conductor`}>
                      Conductor <span className="req" aria-hidden="true">*</span>
                    </label>
                    <input
                      id={`${formId}-conductor`}
                      type="text"
                      name="conductor"
                      value={formValues.conductor}
                      onChange={handleRouteChange}
                      onBlur={handleRouteBlur}
                      placeholder="Nombre del conductor"
                      required
                      minLength={3}
                      aria-invalid={Boolean(formTouched.conductor && formErrors.conductor)}
                    />
                    {formTouched.conductor && formErrors.conductor && (
                      <p className="field-error">{formErrors.conductor}</p>
                    )}
                  </div>

                  <div className="field-group">
                    <label htmlFor={`${formId}-zona`}>
                      Ciudad y Zona <span className="req" aria-hidden="true">*</span>
                    </label>
                    <input
                      id={`${formId}-zona`}
                      type="text"
                      name="zona"
                      value={formValues.zona}
                      onChange={handleRouteChange}
                      onBlur={handleRouteBlur}
                      placeholder="Ej. Bogotá - Chapinero"
                      required
                      minLength={3}
                      aria-invalid={Boolean(formTouched.zona && formErrors.zona)}
                    />
                    {formTouched.zona && formErrors.zona && (
                      <p className="field-error">{formErrors.zona}</p>
                    )}
                  </div>

                  <div className="field-group">
                    <label htmlFor={`${formId}-total`}>
                      Entregas Programadas <span className="req" aria-hidden="true">*</span>
                    </label>
                    <input
                      id={`${formId}-total`}
                      type="number"
                      name="totalEntregas"
                      min={1}
                      max={200}
                      value={formValues.totalEntregas}
                      onChange={handleRouteChange}
                      onBlur={handleRouteBlur}
                      required
                      aria-invalid={Boolean(formTouched.totalEntregas && formErrors.totalEntregas)}
                    />
                    {formTouched.totalEntregas && formErrors.totalEntregas && (
                      <p className="field-error">{formErrors.totalEntregas}</p>
                    )}
                  </div>

                  <button
                    type="submit"
                    className="btn btn-primary btn-block"
                    disabled={formStatus.type === 'loading'}
                  >
                    {formStatus.type === 'loading' ? (
                      <Spinner label="Creando despacho..." />
                    ) : (
                      'Registrar Despacho'
                    )}
                  </button>
                </form>
              </section>

              <section className="flux-card table-card" aria-labelledby="routes-table-title">
                <div className="table-toolbar">
                  <h2 id="routes-table-title" className="card-title">Rutas y Despachos en Curso</h2>
                  <search className="search-bar">
                    <form className="search-form" onSubmit={handleSearchSubmit}>
                      <label htmlFor={`${formId}-buscar`} className="visually-hidden">
                        Buscar por placa, conductor o zona
                      </label>
                      <input
                        id={`${formId}-buscar`}
                        type="search"
                        value={busqueda}
                        onChange={(e) => setBusqueda(e.target.value)}
                        placeholder="Buscar placa o zona..."
                      />
                      <select
                        aria-label="Filtrar por estado"
                        value={filtroEstado}
                        onChange={(e) => setFiltroEstado(e.target.value)}
                      >
                        <option value="Todos">Todos</option>
                        <option value="En Ruta">En Ruta</option>
                        <option value="Completado">Completado</option>
                      </select>
                      <button type="submit" className="btn btn-sm btn-outline">
                        Filtrar
                      </button>
                    </form>
                  </search>
                </div>

                {loadingData ? (
                  <div className="table-loading">
                    <Spinner label="Actualizando rutas..." />
                  </div>
                ) : rutas.length === 0 ? (
                  <p className="empty-state">No hay rutas que coincidan con tu filtro.</p>
                ) : (
                  <div className="table-scroll">
                    <table className="flux-table">
                      <thead>
                        <tr>
                          <th>Placa</th>
                          <th>Conductor</th>
                          <th>Zona</th>
                          <th>Progreso</th>
                          <th>Estado</th>
                          <th>Acción</th>
                        </tr>
                      </thead>
                      <tbody>
                        {rutas.map((ruta) => {
                          const completado = ruta.estado === 'Completado';
                          return (
                            <tr key={ruta.id}>
                              <td><strong>{ruta.placa}</strong></td>
                              <td>{ruta.conductor}</td>
                              <td>{ruta.zona}</td>
                              <td>{ruta.entregados} / {ruta.totalEntregas}</td>
                              <td>
                                <span className={`status-pill ${completado ? 'pill-done' : 'pill-active'}`}>
                                  {ruta.estado}
                                </span>
                              </td>
                              <td>
                                <button
                                  type="button"
                                  className="btn btn-sm btn-outline"
                                  disabled={completado || updatingId === ruta.id}
                                  onClick={() => handleAdvanceRoute(ruta.id)}
                                >
                                  {updatingId === ruta.id
                                    ? 'Actualizando...'
                                    : completado
                                    ? 'Finalizado'
                                    : '+2 Entregas'}
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            </div>
          </>
        )}
      </div>
    </main>
  );
}
