import { Link } from 'react-router-dom';
import { BrandIcon } from './Icons.jsx';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div className="footer-col">
          <div className="footer-brand">
            <BrandIcon className="brand-icon" />
            <span>FLUX Logistic</span>
          </div>
          <p className="footer-copy">
            Plataforma de optimización de rutas con IA y logística de última milla diseñada para pymes en Colombia.
          </p>
        </div>

        <div className="footer-col">
          <h2 className="footer-heading">Enlaces Rápidos</h2>
          <ul className="footer-links">
            <li><Link to="/">Inicio</Link></li>
            <li><Link to="/nosotros">Sobre Nosotros</Link></li>
            <li><a href="/#funcionalidades">Funcionalidades</a></li>
            <li><a href="/#planes">Planes SaaS</a></li>
            <li><Link to="/contacto">Contacto</Link></li>
          </ul>
        </div>

        <div className="footer-col">
          <h2 className="footer-heading">Contacto</h2>
          <ul className="footer-links footer-contact">
            <li>Colombia (Bogotá · Medellín · Cali)</li>
            <li><a href="mailto:contacto@fluxlogistic.co">contacto@fluxlogistic.co</a></li>
            <li>+57 310 987 6543</li>
          </ul>
        </div>
      </div>

      <div className="container footer-bottom">
        <p>© 2026 FLUX Logistic — Proyecto Formativo ADSO (SENA)</p>
      </div>
    </footer>
  );
}
