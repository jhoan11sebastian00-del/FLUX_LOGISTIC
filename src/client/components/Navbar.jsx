import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.jsx';
import { BrandIcon, MenuIcon } from './Icons.jsx';

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  // Cerrar el menú móvil al cambiar de ruta o hash
  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname, location.hash]);

  // Cerrar menú con tecla Escape para accesibilidad
  useEffect(() => {
    if (!menuOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  const handleLogout = async () => {
    const closed = await logout();
    if (closed) navigate('/login');
  };

  return (
    <header className="site-header">
      <nav className="nav-container" aria-label="Navegación principal">
        <Link className="brand-link" to="/">
          <BrandIcon className="brand-icon" />
          <span>
            FLUX <span className="brand-accent">Logistic</span>
          </span>
        </Link>

        <button
          type="button"
          className="nav-toggle"
          aria-expanded={menuOpen}
          aria-controls="primary-navigation"
          aria-label={menuOpen ? 'Cerrar menú de navegación' : 'Abrir menú de navegación'}
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          <MenuIcon open={menuOpen} />
        </button>

        <div
          id="primary-navigation"
          className={`nav-links-panel ${menuOpen ? 'is-open' : ''}`}
        >
          <ul className="nav-list">
            <li>
              <NavLink to="/" end className={({ isActive }) => `nav-item-link ${isActive && !location.hash ? 'is-active' : ''}`}>
                Inicio
              </NavLink>
            </li>
            <li>
              <NavLink to="/nosotros" className={({ isActive }) => `nav-item-link ${isActive ? 'is-active' : ''}`}>
                Qué es FLUX
              </NavLink>
            </li>
            <li>
              <a className="nav-item-link" href="/#funcionalidades">
                Funcionalidades
              </a>
            </li>
            <li>
              <a className="nav-item-link" href="/#como-funciona">
                Cómo Funciona
              </a>
            </li>
            <li>
              <a className="nav-item-link" href="/#planes">
                Planes
              </a>
            </li>
            <li>
              <NavLink to="/contacto" className={({ isActive }) => `nav-item-link ${isActive ? 'is-active' : ''}`}>
                Contacto
              </NavLink>
            </li>
            <li>
              <NavLink to="/prototipo" className={({ isActive }) => `nav-item-link ${isActive ? 'is-active' : ''}`}>
                Consola
              </NavLink>
            </li>
            <li>
              <NavLink to="/arquitectura" className={({ isActive }) => `nav-item-link ${isActive ? 'is-active' : ''}`}>
                Arquitectura
              </NavLink>
            </li>
          </ul>

          <div className="nav-actions">
            {user ? (
              <>
                <Link className="btn btn-sm btn-outline" to="/menu">
                  Panel Pyme
                </Link>
                <button type="button" className="btn btn-sm btn-danger-outline" onClick={handleLogout}>
                  Salir
                </button>
              </>
            ) : (
              <>
                <Link className="btn btn-sm btn-outline" to="/login">
                  Ingresar
                </Link>
                <Link className="btn btn-sm btn-primary" to="/registro">
                  Crear Cuenta
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>
    </header>
  );
}
