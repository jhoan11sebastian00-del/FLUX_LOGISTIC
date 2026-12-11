import { Link } from 'react-router-dom';
import { ArrowRightIcon } from '../components/Icons.jsx';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';

export default function NosotrosPage() {
  useDocumentTitle(
    'Sobre Nosotros | FLUX Logistic',
    'Conoce la misión, visión y tecnología de FLUX Logistic, proyecto formativo ADSO SENA para pymes en Colombia.'
  );

  return (
    <main id="main-content" className="page-main">
      <div className="container">
        <header className="page-header">
          <span className="eyebrow">Proyecto Formativo ADSO · SENA</span>
          <h1>Sobre Nosotros — FLUX Logistic</h1>
          <p className="section-lead">
            Ingeniería de software aplicada a la optimización logística de pequeñas y medianas empresas en Colombia.
          </p>
        </header>

        <section className="split-grid about-row" aria-labelledby="mision-heading">
          <div className="media-frame media-frame-portrait">
            <img
              src="/img/flux-banner.webp"
              alt="Visión tecnológica de FLUX Logistic"
              width="576"
              height="1024"
              fetchPriority="high"
              loading="eager"
            />
          </div>

          <div className="split-copy">
            <h2 id="mision-heading">Nuestra Misión</h2>
            <p>
              Ayudar a las pequeñas y medianas empresas de mensajería y transporte urbano a optimizar sus rutas de entrega mediante algoritmos inteligentes y seguimiento satelital accesible.
            </p>
            <h2>Nuestra Visión</h2>
            <p>
              Convertirnos en la plataforma de referencia en Colombia para la gestión eficiente de flotas de última milla, cerrando la brecha tecnológica frente a grandes operadores.
            </p>
            <div className="hero-actions">
              <Link to="/contacto" className="btn btn-primary">
                Hablar con un asesor <ArrowRightIcon />
              </Link>
              <Link to="/login" className="btn btn-ghost">
                Probar Panel Pyme
              </Link>
            </div>
          </div>
        </section>

        <section className="split-grid split-reverse about-row" aria-labelledby="cobertura-heading">
          <figure className="media-figure">
            <img
              src="/img/mapa-cobertura.webp"
              alt="Mapa de cobertura FLUX en Bogotá, Medellín y Cali"
              width="1024"
              height="576"
              loading="lazy"
            />
            <figcaption>Operación optimizada para corredores urbanos de Colombia</figcaption>
          </figure>

          <div className="split-copy">
            <h2 id="cobertura-heading">Cobertura y Tecnología</h2>
            <p>
              El sistema integra datos de tráfico en tiempo real, validación de entregas y conectividad GPS/IoT para monitorear vehículos en Bogotá, Medellín, Cali y sus áreas metropolitanas.
            </p>
            <p>
              Construido con arquitectura modular en Node.js, Express y React para ofrecer tiempos de respuesta rápidos en web y dispositivos móviles.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
