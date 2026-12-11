import { Link, useLocation } from 'react-router-dom';
import { ArrowRightIcon } from '../components/Icons.jsx';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';

export default function NotFoundPage() {
  const location = useLocation();

  useDocumentTitle(
    '404 — Ruta no encontrada | FLUX Logistic',
    'La página solicitada no existe en FLUX Logistic. Regresa al inicio o explora nuestros planes.'
  );

  return (
    <main id="main-content" className="page-main not-found-main">
      <div className="container">
        <section className="flux-card not-found-card" aria-labelledby="not-found-title">
          <p className="not-found-code" aria-hidden="true">404</p>
          <span className="eyebrow">Error 404 · Telemetría Perdida</span>
          <h1 id="not-found-title">Esta ruta no está en nuestro mapa</h1>
          <p className="section-lead">
            No encontramos la dirección <code>{location.pathname}</code>. Puede que el enlace haya cambiado o esté mal escrito.
          </p>
          <div className="hero-actions">
            <Link to="/" className="btn btn-primary">
              Volver al Inicio <ArrowRightIcon />
            </Link>
            <Link to="/contacto" className="btn btn-ghost">
              Ir a Contacto
            </Link>
            <Link to="/login" className="btn btn-outline">
              Panel Pyme
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
