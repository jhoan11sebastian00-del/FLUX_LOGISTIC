import { useState } from 'react';
import { Link } from 'react-router-dom';
import { MENUS, ROLES } from '../data/operacionDemo.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { PanelActivo } from './PrototipoPaneles.jsx';

export default function PrototipoPage() {
  useDocumentTitle(
    'Consola operativa | FLUX Logistic',
    'Prototipo de paneles de FLUX: administrador, coordinador, conductor y cliente.'
  );

  const [rolId, setRolId] = useState('coordinador');
  const [panel, setPanel] = useState('envios');
  const rol = ROLES.find((item) => item.id === rolId) || ROLES[1];
  const menu = MENUS[rol.id];

  const cambiarRol = (id) => {
    setRolId(id);
    setPanel(MENUS[id][0].id);
  };

  return (
    <div className="ops-shell">
      <aside className="ops-side">
        <Link className="ops-brand" to="/">
          FLUX <span>Logistic</span>
        </Link>
        <p className="ops-kicker">Prototipo de consola</p>
        <nav aria-label="Paneles del rol">
          <ul className="ops-menu">
            {menu.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  className={panel === item.id ? 'is-active' : ''}
                  aria-current={panel === item.id ? 'page' : undefined}
                  onClick={() => setPanel(item.id)}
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
            <p className="eyebrow">{rol.nombre} · {rol.persona}</p>
            <h1>{menu.find((item) => item.id === panel)?.label}</h1>
            <p>{rol.resumen}</p>
          </div>
          <div className="ops-roles" role="group" aria-label="Cambiar rol de demostración">
            {ROLES.map((item) => (
              <button
                key={item.id}
                type="button"
                className={item.id === rol.id ? 'is-active' : ''}
                aria-pressed={item.id === rol.id}
                onClick={() => cambiarRol(item.id)}
              >
                {item.nombre}
              </button>
            ))}
          </div>
        </header>

        <p className="ops-note">
          Datos de muestra del modelo relacional. Los filtros y el botón de llegada funcionan en esta sesión; no se guardan en base de datos.
        </p>

        <PanelActivo panel={panel} />
      </main>
    </div>
  );
}
