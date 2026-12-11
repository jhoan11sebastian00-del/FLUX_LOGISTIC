import ContactForm from '../components/ContactForm.jsx';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';

export default function ContactoPage() {
  useDocumentTitle(
    'Contacto y Cotización | FLUX Logistic',
    'Solicita una cotización o demostración personalizada de FLUX Logistic para la flota de tu empresa en Colombia.'
  );

  return (
    <main id="main-content" className="page-main">
      <div className="container">
        <header className="page-header">
          <span className="eyebrow">Asesoría Comercial</span>
          <h1>Contacto y Asesoría</h1>
          <p className="section-lead">
            Escríbenos para solicitar información técnica o cotizar el plan ideal para tu flota.
          </p>
        </header>

        <div className="contact-layout">
          <section className="flux-card form-card" aria-labelledby="contact-page-heading">
            <h2 id="contact-page-heading" className="card-title">Formulario de Contacto</h2>
            <ContactForm headingId="contact-page-heading" />
          </section>

          <aside className="flux-card info-card" aria-label="Información de contacto">
            <h2 className="card-title">Información Directa</h2>
            <dl className="info-list">
              <div>
                <dt>Ubicación</dt>
                <dd>Colombia (Bogotá D.C., Medellín, Cali)</dd>
              </div>
              <div>
                <dt>Correo</dt>
                <dd><a href="mailto:contacto@fluxlogistic.co">contacto@fluxlogistic.co</a></dd>
              </div>
              <div>
                <dt>WhatsApp</dt>
                <dd>+57 310 987 6543</dd>
              </div>
              <div>
                <dt>Horario</dt>
                <dd>Lunes a Viernes · 8:00 AM – 6:00 PM</dd>
              </div>
            </dl>
            <hr className="divider" />
            <p className="muted-note">
              Proyecto formativo desarrollado por estudiante de Análisis y Desarrollo de Software (ADSO — SENA).
            </p>
          </aside>
        </div>
      </div>
    </main>
  );
}
