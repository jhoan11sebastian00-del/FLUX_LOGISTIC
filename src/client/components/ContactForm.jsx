import { useId, useRef, useState } from 'react';
import { AlertIcon, CheckIcon } from './Icons.jsx';
import { Spinner } from './LoadingState.jsx';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const INITIAL_FORM = {
  nombre: '',
  empresa: '',
  email: '',
  vehiculos: '4-10',
  mensaje: '',
  aceptaTratamiento: false,
};

function validateContact(values) {
  const errors = {};
  const nombre = values.nombre.trim();
  const empresa = values.empresa.trim();
  const email = values.email.trim();
  const mensaje = values.mensaje.trim();
  if (nombre.length < 2 || nombre.length > 100) {
    errors.nombre = 'Ingresa tu nombre completo (de 2 a 100 caracteres).';
  }
  if (empresa.length < 2 || empresa.length > 120) {
    errors.empresa = 'Ingresa el nombre de tu empresa (de 2 a 120 caracteres).';
  }
  if (email.length > 120 || !EMAIL_REGEX.test(email)) {
    errors.email = 'Ingresa un correo válido de máximo 120 caracteres.';
  }
  if (!['1-3', '4-10', '11+'].includes(values.vehiculos)) {
    errors.vehiculos = 'Selecciona un rango válido de vehículos.';
  }
  if (mensaje && mensaje.length < 5) errors.mensaje = 'Si escribes un mensaje, usa al menos 5 caracteres.';
  if (mensaje.length > 1000) errors.mensaje = 'El mensaje no puede superar 1000 caracteres.';
  if (values.aceptaTratamiento !== true) errors.aceptaTratamiento = 'Autoriza el tratamiento de tus datos para enviar la solicitud.';
  return errors;
}

export default function ContactForm({ compact = false, headingId }) {
  const formId = useId();
  const [values, setValues] = useState(INITIAL_FORM);
  const [touched, setTouched] = useState({});
  const [fieldErrors, setFieldErrors] = useState({});
  const [status, setStatus] = useState({ type: 'idle', message: '' });
  const formRef = useRef(null);

  const isSubmitting = status.type === 'loading';

  const handleChange = (e) => {
    const { name, type, value, checked } = e.target;
    const nextValues = { ...values, [name]: type === 'checkbox' ? checked : value };
    setValues(nextValues);

    // Limpiar el error del campo tan pronto el usuario corrige el valor
    if (fieldErrors[name]) {
      const revalidated = validateContact(nextValues);
      setFieldErrors((prev) => ({ ...prev, [name]: revalidated[name] || '' }));
    }
  };

  const handleBlur = (e) => {
    const { name } = e.target;
    setTouched((prev) => ({ ...prev, [name]: true }));
    const errors = validateContact(values);
    setFieldErrors((prev) => ({ ...prev, [name]: errors[name] || '' }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errors = validateContact(values);
    setTouched({
      nombre: true,
      empresa: true,
      email: true,
      vehiculos: true,
      mensaje: true,
      aceptaTratamiento: true,
    });

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setStatus({ type: 'error', message: 'Revisa los campos marcados antes de enviar.' });
      const firstInvalidName = Object.keys(errors)[0];
      formRef.current?.querySelector(`[name="${firstInvalidName}"]`)?.focus();
      return;
    }

    setStatus({ type: 'loading', message: '' });
    setFieldErrors({});

    try {
      const response = await fetch('/api/contacto', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      });

      const data = await response.json();
      if (!response.ok) {
        if (data.fields) setFieldErrors(data.fields);
        setStatus({
          type: 'error',
          message: data.error || 'No se pudo enviar la solicitud. Intenta nuevamente.',
        });
        return;
      }

      setStatus({ type: 'success', message: data.message });
      setValues(INITIAL_FORM);
      setTouched({});
    } catch {
      setStatus({
        type: 'error',
        message: 'Error de conexión con el servidor. Verifica que Node.js esté activo.',
      });
    }
  };

  return (
    <form
      ref={formRef}
      className={`flux-form ${compact ? 'flux-form-grid' : ''}`}
      onSubmit={handleSubmit}
      noValidate
      aria-labelledby={headingId}
    >
      {status.type === 'success' && (
        <div className="alert alert-success span-full" role="status" aria-live="polite">
          <CheckIcon />
          <span>{status.message}</span>
        </div>
      )}

      {status.type === 'error' && status.message && (
        <div className="alert alert-error span-full" role="alert">
          <AlertIcon />
          <span>{status.message}</span>
        </div>
      )}

      <div className="field-group">
        <label htmlFor={`${formId}-nombre`}>
          Nombre Completo <span className="req" aria-hidden="true">*</span>
        </label>
        <input
          id={`${formId}-nombre`}
          type="text"
          name="nombre"
          value={values.nombre}
          onChange={handleChange}
          onBlur={handleBlur}
          placeholder="Tu nombre"
          autoComplete="name"
          required
          minLength={2}
          maxLength={100}
          aria-invalid={Boolean(touched.nombre && fieldErrors.nombre)}
          aria-describedby={fieldErrors.nombre ? `${formId}-nombre-err` : undefined}
        />
        {touched.nombre && fieldErrors.nombre && (
          <p id={`${formId}-nombre-err`} className="field-error">
            {fieldErrors.nombre}
          </p>
        )}
      </div>

      <div className="field-group">
        <label htmlFor={`${formId}-empresa`}>
          Empresa o Pyme <span className="req" aria-hidden="true">*</span>
        </label>
        <input
          id={`${formId}-empresa`}
          type="text"
          name="empresa"
          value={values.empresa}
          onChange={handleChange}
          onBlur={handleBlur}
          placeholder="Nombre de la empresa"
          autoComplete="organization"
          required
          minLength={2}
          maxLength={120}
          aria-invalid={Boolean(touched.empresa && fieldErrors.empresa)}
          aria-describedby={fieldErrors.empresa ? `${formId}-empresa-err` : undefined}
        />
        {touched.empresa && fieldErrors.empresa && (
          <p id={`${formId}-empresa-err`} className="field-error">
            {fieldErrors.empresa}
          </p>
        )}
      </div>

      <div className="field-group">
        <label htmlFor={`${formId}-email`}>
          Correo Electrónico <span className="req" aria-hidden="true">*</span>
        </label>
        <input
          id={`${formId}-email`}
          type="email"
          inputMode="email"
          name="email"
          value={values.email}
          onChange={handleChange}
          onBlur={handleBlur}
          placeholder="correo@empresa.com"
          autoComplete="email"
          autoCorrect="off"
          autoCapitalize="none"
          spellCheck={false}
          required
          maxLength={120}
          aria-invalid={Boolean(touched.email && fieldErrors.email)}
          aria-describedby={fieldErrors.email ? `${formId}-email-err` : undefined}
        />
        {touched.email && fieldErrors.email && (
          <p id={`${formId}-email-err`} className="field-error">
            {fieldErrors.email}
          </p>
        )}
      </div>

      <div className="field-group">
        <label htmlFor={`${formId}-vehiculos`}>Cantidad de Vehículos</label>
        <select
          id={`${formId}-vehiculos`}
          name="vehiculos"
          value={values.vehiculos}
          onChange={handleChange}
          aria-invalid={Boolean(touched.vehiculos && fieldErrors.vehiculos)}
          aria-describedby={fieldErrors.vehiculos ? `${formId}-vehiculos-err` : undefined}
        >
          <option value="1-3">1 a 3 vehículos</option>
          <option value="4-10">4 a 10 vehículos</option>
          <option value="11+">Más de 10 vehículos</option>
        </select>
        {touched.vehiculos && fieldErrors.vehiculos && (
          <p id={`${formId}-vehiculos-err`} className="field-error">{fieldErrors.vehiculos}</p>
        )}
      </div>

      <div className="field-group span-full">
        <label htmlFor={`${formId}-mensaje`}>Mensaje o Consulta</label>
        <textarea
          id={`${formId}-mensaje`}
          name="mensaje"
          rows={3}
          value={values.mensaje}
          onChange={handleChange}
          onBlur={handleBlur}
          placeholder="Cuéntanos sobre tus rutas o ciudad de operación..."
          maxLength={1000}
          aria-invalid={Boolean(touched.mensaje && fieldErrors.mensaje)}
          aria-describedby={fieldErrors.mensaje ? `${formId}-msg-err` : undefined}
        />
        {touched.mensaje && fieldErrors.mensaje && (
          <p id={`${formId}-msg-err`} className="field-error">
            {fieldErrors.mensaje}
          </p>
        )}
      </div>

      <div className="field-group span-full consent-field">
        <label className="consent-label" htmlFor={`${formId}-consentimiento`}>
          <input
            id={`${formId}-consentimiento`}
            type="checkbox"
            name="aceptaTratamiento"
            checked={values.aceptaTratamiento}
            onChange={handleChange}
            onBlur={handleBlur}
            required
            aria-invalid={Boolean(touched.aceptaTratamiento && fieldErrors.aceptaTratamiento)}
            aria-describedby={fieldErrors.aceptaTratamiento ? `${formId}-consent-err` : undefined}
          />
          <span>Autorizo el tratamiento de mis datos personales para gestionar esta solicitud.</span>
        </label>
        {touched.aceptaTratamiento && fieldErrors.aceptaTratamiento && (
          <p id={`${formId}-consent-err`} className="field-error">{fieldErrors.aceptaTratamiento}</p>
        )}
      </div>

      <div className="form-submit-row span-full">
        <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
          {isSubmitting ? <Spinner label="Enviando solicitud..." /> : 'Enviar Solicitud'}
        </button>
      </div>
    </form>
  );
}
