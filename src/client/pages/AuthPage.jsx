import { useEffect, useId, useRef, useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { AlertIcon, CheckIcon, EyeIcon } from '../components/Icons.jsx';
import { PageLoader, Spinner } from '../components/LoadingState.jsx';
import { useAuth } from '../hooks/useAuth.jsx';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_REGEX = /^\d{7,15}$/;
const VEHICULOS_VALIDOS = ['1-3', '4-10', '11+'];
const ROLES_REGISTRO = ['coordinador', 'conductor'];

const INITIAL_LOGIN = { usuario: '', contrasena: '' };
const INITIAL_REGISTRO = {
  nombre: '',
  empresa: '',
  email: '',
  telefono: '',
  rol: 'coordinador',
  vehiculos: '4-10',
  contrasena: '',
  contrasenaConfirm: '',
  terminos: false,
};

function validateLogin(values) {
  const errors = {};
  if (!values.usuario.trim() || values.usuario.trim().length > 120) {
    errors.usuario = 'Ingresa tu usuario o correo (máximo 120 caracteres).';
  }
  if (!values.contrasena || values.contrasena.length > 128) {
    errors.contrasena = 'Ingresa tu contraseña (máximo 128 caracteres).';
  }
  return errors;
}

function validateRegistro(values) {
  const errors = {};
  const nombre = values.nombre.trim();
  const empresa = values.empresa.trim();
  const email = values.email.trim();
  if (nombre.length < 2 || nombre.length > 100) errors.nombre = 'Usa entre 2 y 100 caracteres.';
  if (empresa.length < 2 || empresa.length > 120) errors.empresa = 'Usa entre 2 y 120 caracteres.';
  if (email.length > 120 || !EMAIL_REGEX.test(email)) errors.email = 'Correo inválido (máximo 120 caracteres).';
  if (!PHONE_REGEX.test(values.telefono.replace(/\s+/g, ''))) {
    errors.telefono = 'Ingresa entre 7 y 15 dígitos.';
  }
  if (values.telefono.trim().length > 20) errors.telefono = 'El teléfono no puede superar 20 caracteres.';
  if (!ROLES_REGISTRO.includes(values.rol)) errors.rol = 'Selecciona un rol válido.';
  if (!VEHICULOS_VALIDOS.includes(values.vehiculos)) errors.vehiculos = 'Selecciona una cantidad válida.';
  if (values.contrasena.length < 8 || values.contrasena.length > 128) {
    errors.contrasena = 'La contraseña debe tener entre 8 y 128 caracteres.';
  }
  if (values.contrasenaConfirm !== values.contrasena || !values.contrasenaConfirm) {
    errors.contrasenaConfirm = 'Las contraseñas no coinciden.';
  }
  if (values.terminos !== true) errors.terminos = 'Debes aceptar el tratamiento de datos personales.';
  return errors;
}

export default function AuthPage({ initialTab = 'login' }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, loading: authLoading, setUser } = useAuth();
  const baseId = useId();

  const [tab, setTab] = useState(initialTab);
  const [loginValues, setLoginValues] = useState(INITIAL_LOGIN);
  const [loginTouched, setLoginTouched] = useState({});
  const [loginErrors, setLoginErrors] = useState({});
  const [showLoginPass, setShowLoginPass] = useState(false);

  const [regValues, setRegValues] = useState(INITIAL_REGISTRO);
  const [regTouched, setRegTouched] = useState({});
  const [regErrors, setRegErrors] = useState({});
  const [showRegPass, setShowRegPass] = useState(false);

  const [status, setStatus] = useState({ type: 'idle', message: '' });
  const loginFormRef = useRef(null);
  const regFormRef = useRef(null);

  useEffect(() => {
    setTab(location.pathname === '/registro' ? 'registro' : initialTab);
    setStatus({ type: 'idle', message: '' });
  }, [location.pathname, initialTab]);

  useDocumentTitle(
    tab === 'registro'
      ? 'Crear Cuenta Empresarial | FLUX Logistic'
      : 'Iniciar Sesión | FLUX Logistic',
    'Accede al panel de control Pyme de FLUX Logistic o crea una cuenta para gestionar tus rutas.'
  );

  if (authLoading) {
    return <PageLoader message="Verificando sesión activa..." />;
  }

  if (user) {
    return <Navigate to="/menu" replace />;
  }

  const isSubmitting = status.type === 'loading';

  const switchTab = (nextTab) => {
    setTab(nextTab);
    setStatus({ type: 'idle', message: '' });
    navigate(nextTab === 'registro' ? '/registro' : '/login', { replace: true });
  };

  const handleLoginChange = (e) => {
    const { name, value } = e.target;
    const next = { ...loginValues, [name]: value };
    setLoginValues(next);
    if (loginErrors[name]) {
      const reval = validateLogin(next);
      setLoginErrors((prev) => ({ ...prev, [name]: reval[name] || '' }));
    }
  };

  const handleLoginBlur = (e) => {
    const { name } = e.target;
    setLoginTouched((prev) => ({ ...prev, [name]: true }));
    const errs = validateLogin(loginValues);
    setLoginErrors((prev) => ({ ...prev, [name]: errs[name] || '' }));
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    const errs = validateLogin(loginValues);
    setLoginTouched({ usuario: true, contrasena: true });
    if (Object.keys(errs).length > 0) {
      setLoginErrors(errs);
      setStatus({ type: 'error', message: 'Completa tus credenciales para ingresar.' });
      const firstKey = Object.keys(errs)[0];
      loginFormRef.current?.querySelector(`[name="${firstKey}"]`)?.focus();
      return;
    }

    setStatus({ type: 'loading', message: '' });
    setLoginErrors({});

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify(loginValues),
      });
      const data = await res.json();

      if (!res.ok) {
        if (data.fields) setLoginErrors(data.fields);
        setStatus({ type: 'error', message: data.error || 'No fue posible iniciar sesión.' });
        return;
      }

      setUser(data.user);
      navigate('/menu', { replace: true });
    } catch {
      setStatus({
        type: 'error',
        message: 'No pudimos conectar con el servidor Node.js. Intenta de nuevo.',
      });
    }
  };

  const handleRegChange = (e) => {
    const { name, type, value, checked } = e.target;
    const next = { ...regValues, [name]: type === 'checkbox' ? checked : value };
    setRegValues(next);
    if (regErrors[name] || name === 'contrasena') {
      const reval = validateRegistro(next);
      setRegErrors((prev) => ({
        ...prev,
        [name]: reval[name] || '',
        ...(name === 'contrasena' && regTouched.contrasenaConfirm
          ? { contrasenaConfirm: reval.contrasenaConfirm || '' }
          : {}),
      }));
    }
  };

  const handleRegBlur = (e) => {
    const { name } = e.target;
    setRegTouched((prev) => ({ ...prev, [name]: true }));
    const errs = validateRegistro(regValues);
    setRegErrors((prev) => ({ ...prev, [name]: errs[name] || '' }));
  };

  const handleRegSubmit = async (e) => {
    e.preventDefault();
    const errs = validateRegistro(regValues);
    setRegTouched({
      nombre: true,
      empresa: true,
      email: true,
      telefono: true,
      rol: true,
      vehiculos: true,
      contrasena: true,
      contrasenaConfirm: true,
      terminos: true,
    });

    if (Object.keys(errs).length > 0) {
      setRegErrors(errs);
      setStatus({ type: 'error', message: 'Corrige los campos marcados para crear la cuenta.' });
      const firstKey = Object.keys(errs)[0];
      regFormRef.current?.querySelector(`[name="${firstKey}"]`)?.focus();
      return;
    }

    setStatus({ type: 'loading', message: '' });
    setRegErrors({});

    try {
      const res = await fetch('/api/auth/registro', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(regValues),
      });
      const data = await res.json();

      if (!res.ok) {
        if (data.fields) setRegErrors(data.fields);
        setStatus({ type: 'error', message: data.error || 'Error al registrar la cuenta.' });
        return;
      }

      const registeredEmail = regValues.email;
      setRegValues(INITIAL_REGISTRO);
      setRegTouched({});
      setLoginValues({ usuario: registeredEmail, contrasena: '' });
      setTab('login');
      navigate('/login', { replace: true });
      setStatus({ type: 'success', message: data.message });
    } catch {
      setStatus({
        type: 'error',
        message: 'Error de red al intentar crear tu cuenta.',
      });
    }
  };

  const fillDemoCredentials = () => {
    setLoginValues({ usuario: 'admin', contrasena: '1234' });
    setLoginErrors({});
    setStatus({ type: 'idle', message: '' });
  };

  return (
    <main id="main-content" className="page-main auth-main">
      <div className="container auth-container">
        <section className="flux-card auth-card" aria-labelledby="auth-heading">
          <header className="auth-header">
            <span className="eyebrow">Acceso Seguro</span>
            <h1 id="auth-heading">Acceso a FLUX Logistic</h1>
            <p className="section-lead">
              Inicia sesión con tu cuenta o registra una nueva empresa.
            </p>
          </header>

          {status.type === 'error' && status.message && (
            <div className="alert alert-error" role="alert">
              <AlertIcon />
              <span>{status.message}</span>
            </div>
          )}

          {status.type === 'success' && status.message && (
            <div className="alert alert-success" role="status" aria-live="polite">
              <CheckIcon />
              <span>{status.message}</span>
            </div>
          )}

          <div className="tabs-bar" role="tablist" aria-label="Opciones de acceso">
            <button
              type="button"
              role="tab"
              id={`${baseId}-tab-login`}
              aria-selected={tab === 'login'}
              aria-controls={`${baseId}-panel-login`}
              className={`tab-btn ${tab === 'login' ? 'is-active' : ''}`}
              onClick={() => switchTab('login')}
            >
              Iniciar Sesión
            </button>
            <button
              type="button"
              role="tab"
              id={`${baseId}-tab-registro`}
              aria-selected={tab === 'registro'}
              aria-controls={`${baseId}-panel-registro`}
              className={`tab-btn ${tab === 'registro' ? 'is-active' : ''}`}
              onClick={() => switchTab('registro')}
            >
              Crear Cuenta
            </button>
          </div>

          {tab === 'login' ? (
            <div
              id={`${baseId}-panel-login`}
              role="tabpanel"
              aria-labelledby={`${baseId}-tab-login`}
            >
              <form ref={loginFormRef} className="flux-form" onSubmit={handleLoginSubmit} noValidate>
                <div className="field-group">
                  <label htmlFor={`${baseId}-usuario`}>
                    Usuario o Correo <span className="req" aria-hidden="true">*</span>
                  </label>
                  <input
                    id={`${baseId}-usuario`}
                    type="text"
                    name="usuario"
                    value={loginValues.usuario}
                    onChange={handleLoginChange}
                    onBlur={handleLoginBlur}
                    placeholder="admin o correo@empresa.com"
                    autoComplete="username"
                    autoCorrect="off"
                    autoCapitalize="none"
                    spellCheck={false}
                    required
                    maxLength={120}
                    aria-invalid={Boolean(loginTouched.usuario && loginErrors.usuario)}
                    aria-describedby={loginErrors.usuario ? `${baseId}-usuario-err` : undefined}
                  />
                  {loginTouched.usuario && loginErrors.usuario && (
                    <p id={`${baseId}-usuario-err`} className="field-error">
                      {loginErrors.usuario}
                    </p>
                  )}
                </div>

                <div className="field-group">
                  <label htmlFor={`${baseId}-contrasena`}>
                    Contraseña <span className="req" aria-hidden="true">*</span>
                  </label>
                  <div className="password-wrap">
                    <input
                      id={`${baseId}-contrasena`}
                      type={showLoginPass ? 'text' : 'password'}
                      name="contrasena"
                      value={loginValues.contrasena}
                      onChange={handleLoginChange}
                      onBlur={handleLoginBlur}
                      placeholder="Tu contraseña"
                      autoComplete="current-password"
                      required
                      maxLength={128}
                      aria-invalid={Boolean(loginTouched.contrasena && loginErrors.contrasena)}
                      aria-describedby={loginErrors.contrasena ? `${baseId}-pass-err` : undefined}
                    />
                    <button
                      type="button"
                      className="toggle-pass-btn"
                      aria-pressed={showLoginPass}
                      aria-label={showLoginPass ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                      onClick={() => setShowLoginPass((v) => !v)}
                    >
                      <EyeIcon visible={showLoginPass} />
                    </button>
                  </div>
                  {loginTouched.contrasena && loginErrors.contrasena && (
                    <p id={`${baseId}-pass-err`} className="field-error">
                      {loginErrors.contrasena}
                    </p>
                  )}
                </div>

                <button type="submit" className="btn btn-primary btn-block" disabled={isSubmitting}>
                  {isSubmitting ? <Spinner label="Verificando acceso..." /> : 'Iniciar Sesión'}
                </button>

                <div className="demo-box">
                  <span>
                    Usuario demo: <strong>admin</strong> · Clave: <strong>1234</strong>
                  </span>
                  <button
                    type="button"
                    className="btn-link"
                    onClick={fillDemoCredentials}
                  >
                    Autocompletar
                  </button>
                </div>
              </form>
            </div>
          ) : (
            <div
              id={`${baseId}-panel-registro`}
              role="tabpanel"
              aria-labelledby={`${baseId}-tab-registro`}
            >
              <form
                ref={regFormRef}
                className="flux-form flux-form-grid"
                onSubmit={handleRegSubmit}
                noValidate
              >
                <div className="field-group">
                  <label htmlFor={`${baseId}-reg-nombre`}>
                    Nombre Completo <span className="req" aria-hidden="true">*</span>
                  </label>
                  <input
                    id={`${baseId}-reg-nombre`}
                    type="text"
                    name="nombre"
                    value={regValues.nombre}
                    onChange={handleRegChange}
                    onBlur={handleRegBlur}
                    placeholder="Tu nombre"
                    autoComplete="name"
                    required
                    minLength={2}
                    maxLength={100}
                    aria-invalid={Boolean(regTouched.nombre && regErrors.nombre)}
                    aria-describedby={regErrors.nombre ? `${baseId}-rnom-err` : undefined}
                  />
                  {regTouched.nombre && regErrors.nombre && (
                    <p id={`${baseId}-rnom-err`} className="field-error">{regErrors.nombre}</p>
                  )}
                </div>

                <div className="field-group">
                  <label htmlFor={`${baseId}-reg-empresa`}>
                    Nombre de la Empresa <span className="req" aria-hidden="true">*</span>
                  </label>
                  <input
                    id={`${baseId}-reg-empresa`}
                    type="text"
                    name="empresa"
                    value={regValues.empresa}
                    onChange={handleRegChange}
                    onBlur={handleRegBlur}
                    placeholder="Tu empresa"
                    autoComplete="organization"
                    required
                    minLength={2}
                    maxLength={120}
                    aria-invalid={Boolean(regTouched.empresa && regErrors.empresa)}
                    aria-describedby={regErrors.empresa ? `${baseId}-remp-err` : undefined}
                  />
                  {regTouched.empresa && regErrors.empresa && (
                    <p id={`${baseId}-remp-err`} className="field-error">{regErrors.empresa}</p>
                  )}
                </div>

                <div className="field-group">
                  <label htmlFor={`${baseId}-reg-email`}>
                    Correo Electrónico <span className="req" aria-hidden="true">*</span>
                  </label>
                  <input
                    id={`${baseId}-reg-email`}
                    type="email"
                    inputMode="email"
                    name="email"
                    value={regValues.email}
                    onChange={handleRegChange}
                    onBlur={handleRegBlur}
                    placeholder="correo@empresa.com"
                    autoComplete="email"
                    autoCorrect="off"
                    autoCapitalize="none"
                    spellCheck={false}
                    required
                    maxLength={120}
                    aria-invalid={Boolean(regTouched.email && regErrors.email)}
                    aria-describedby={regErrors.email ? `${baseId}-rem-err` : undefined}
                  />
                  {regTouched.email && regErrors.email && (
                    <p id={`${baseId}-rem-err`} className="field-error">{regErrors.email}</p>
                  )}
                </div>

                <div className="field-group">
                  <label htmlFor={`${baseId}-reg-tel`}>
                    Teléfono / WhatsApp <span className="req" aria-hidden="true">*</span>
                  </label>
                  <input
                    id={`${baseId}-reg-tel`}
                    type="tel"
                    inputMode="tel"
                    name="telefono"
                    value={regValues.telefono}
                    onChange={handleRegChange}
                    onBlur={handleRegBlur}
                    placeholder="3001234567"
                    autoComplete="tel"
                    required
                    pattern="\d{7,15}"
                    maxLength={20}
                    aria-invalid={Boolean(regTouched.telefono && regErrors.telefono)}
                    aria-describedby={regErrors.telefono ? `${baseId}-rtel-err` : undefined}
                  />
                  {regTouched.telefono && regErrors.telefono && (
                    <p id={`${baseId}-rtel-err`} className="field-error">{regErrors.telefono}</p>
                  )}
                </div>

                <div className="field-group">
                  <label htmlFor={`${baseId}-reg-rol`}>
                    Rol <span className="req" aria-hidden="true">*</span>
                  </label>
                  <select
                    id={`${baseId}-reg-rol`}
                    name="rol"
                    value={regValues.rol}
                    onChange={handleRegChange}
                    onBlur={handleRegBlur}
                    aria-invalid={Boolean(regTouched.rol && regErrors.rol)}
                    aria-describedby={regErrors.rol ? `${baseId}-rrol-err` : undefined}
                  >
                    <option value="coordinador">Coordinador de Flota</option>
                    <option value="conductor">Conductor</option>
                  </select>
                  {regTouched.rol && regErrors.rol && (
                    <p id={`${baseId}-rrol-err`} className="field-error">{regErrors.rol}</p>
                  )}
                </div>

                <div className="field-group">
                  <label htmlFor={`${baseId}-reg-veh`}>
                    Cantidad de Vehículos <span className="req" aria-hidden="true">*</span>
                  </label>
                  <select
                    id={`${baseId}-reg-veh`}
                    name="vehiculos"
                    value={regValues.vehiculos}
                    onChange={handleRegChange}
                    onBlur={handleRegBlur}
                    aria-invalid={Boolean(regTouched.vehiculos && regErrors.vehiculos)}
                    aria-describedby={regErrors.vehiculos ? `${baseId}-rveh-err` : undefined}
                  >
                    <option value="1-3">1 a 3 vehículos</option>
                    <option value="4-10">4 a 10 vehículos</option>
                    <option value="11+">Más de 10</option>
                  </select>
                  {regTouched.vehiculos && regErrors.vehiculos && (
                    <p id={`${baseId}-rveh-err`} className="field-error">{regErrors.vehiculos}</p>
                  )}
                </div>

                <div className="field-group">
                  <label htmlFor={`${baseId}-reg-pass`}>
                    Contraseña <span className="req" aria-hidden="true">*</span>
                  </label>
                  <span id={`${baseId}-pass-hint`} className="field-hint">
                    Entre 8 y 128 caracteres.
                  </span>
                  <div className="password-wrap">
                    <input
                      id={`${baseId}-reg-pass`}
                      type={showRegPass ? 'text' : 'password'}
                      name="contrasena"
                      value={regValues.contrasena}
                      onChange={handleRegChange}
                      onBlur={handleRegBlur}
                      placeholder="Contraseña segura"
                      autoComplete="new-password"
                      minLength={8}
                      maxLength={128}
                      required
                      aria-invalid={Boolean(regTouched.contrasena && regErrors.contrasena)}
                      aria-describedby={`${baseId}-pass-hint${regErrors.contrasena ? ` ${baseId}-rpass-err` : ''}`}
                    />
                    <button
                      type="button"
                      className="toggle-pass-btn"
                      aria-pressed={showRegPass}
                      aria-label={showRegPass ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                      onClick={() => setShowRegPass((v) => !v)}
                    >
                      <EyeIcon visible={showRegPass} />
                    </button>
                  </div>
                  {regTouched.contrasena && regErrors.contrasena && (
                    <p id={`${baseId}-rpass-err`} className="field-error">{regErrors.contrasena}</p>
                  )}
                </div>

                <div className="field-group">
                  <label htmlFor={`${baseId}-reg-pass2`}>
                    Confirmar Contraseña <span className="req" aria-hidden="true">*</span>
                  </label>
                  <span className="field-hint">Repite la misma contraseña.</span>
                  <input
                    id={`${baseId}-reg-pass2`}
                    type={showRegPass ? 'text' : 'password'}
                    name="contrasenaConfirm"
                    value={regValues.contrasenaConfirm}
                    onChange={handleRegChange}
                    onBlur={handleRegBlur}
                    placeholder="Repite contraseña"
                    autoComplete="new-password"
                    required
                    maxLength={128}
                    aria-invalid={Boolean(regTouched.contrasenaConfirm && regErrors.contrasenaConfirm)}
                    aria-describedby={regErrors.contrasenaConfirm ? `${baseId}-rpass2-err` : undefined}
                  />
                  {regTouched.contrasenaConfirm && regErrors.contrasenaConfirm && (
                    <p id={`${baseId}-rpass2-err`} className="field-error">
                      {regErrors.contrasenaConfirm}
                    </p>
                  )}
                </div>

                <div className="field-group span-full consent-field">
                  <label className="consent-label" htmlFor={`${baseId}-reg-terminos`}>
                    <input
                      id={`${baseId}-reg-terminos`}
                      type="checkbox"
                      name="terminos"
                      checked={regValues.terminos}
                      onChange={handleRegChange}
                      onBlur={handleRegBlur}
                      required
                      aria-invalid={Boolean(regTouched.terminos && regErrors.terminos)}
                      aria-describedby={regErrors.terminos ? `${baseId}-terms-err` : undefined}
                    />
                    <span>Acepto los términos del servicio y autorizo el tratamiento de mis datos personales.</span>
                  </label>
                  {regTouched.terminos && regErrors.terminos && (
                    <p id={`${baseId}-terms-err`} className="field-error">{regErrors.terminos}</p>
                  )}
                </div>

                <div className="span-full">
                  <button type="submit" className="btn btn-teal btn-block" disabled={isSubmitting}>
                    {isSubmitting ? <Spinner label="Creando cuenta..." /> : 'Registrar Cuenta'}
                  </button>
                </div>
              </form>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
