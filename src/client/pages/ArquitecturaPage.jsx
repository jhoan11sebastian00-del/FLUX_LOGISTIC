import { Link } from 'react-router-dom';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';

const REQUIREMENTS = [
  {
    priority: 'MVP',
    title: 'Despacho y seguimiento de envíos',
    detail: 'Crear una guía, asociar cliente, ruta, paquetes y responsable; consultar la línea de eventos.',
    evidence: 'Modelo relacional, SQL y colecciones Firestore',
  },
  {
    priority: 'MVP',
    title: 'Flota, sensores y asignación',
    detail: 'Consultar disponibilidad, conductor y estado del vehículo; impedir asignar unidades en mantenimiento.',
    evidence: 'ER, BD_FLUX.sql y propuesta de colecciones',
  },
  {
    priority: 'MVP',
    title: 'Vistas por rol',
    detail: 'Dar al coordinador contexto de despacho, al conductor sus paradas y al cliente solo sus guías.',
    evidence: 'Mapa de navegación y modelo de usuarios',
  },
  {
    priority: 'MVP',
    title: 'Ruta sugerida explicable',
    detail: 'Ordenar paradas de muestra y exponer distancia estimada; comunicar que no es una ruta vial real.',
    evidence: 'Lean Canvas y mapa mental',
  },
  {
    priority: 'Siguiente',
    title: 'Demanda y alertas',
    detail: 'Evaluar predicción con históricos suficientes y mostrar alertas con origen, prioridad y acción sugerida.',
    evidence: 'Propuesta de investigación y Lean Canvas',
  },
  {
    priority: 'Siguiente',
    title: 'Reportes y notificaciones',
    detail: 'Exportar reportes filtrados por fecha, conductor o zona e integrar WhatsApp con consentimiento.',
    evidence: 'Hallazgos cualitativos de investigación',
  },
];

const FLOWS = [
  { step: '01', title: 'Cliente registra', detail: 'Cliente, dirección, paquetes y ventana de entrega.' },
  { step: '02', title: 'Coordinador planifica', detail: 'Valida ruta y asigna conductor y vehículo disponible.' },
  { step: '03', title: 'Conductor ejecuta', detail: 'Consulta jornada, registra paradas y novedades.' },
  { step: '04', title: 'Cliente consulta', detail: 'Sigue eventos y confirma la entrega o incidencia.' },
];

const SCREENS = [
  ['Inicio de sesión', 'Acceso y recuperación clara de errores.'],
  ['Centro de operación', 'KPIs, pendientes y alertas para el coordinador.'],
  ['Envíos', 'Búsqueda, filtros y estado con historial visible.'],
  ['Detalle y rastreo', 'Paquetes, vehículo y cronología de seguimiento.'],
  ['Planificador de rutas', 'Paradas y comparación de recorrido de demostración.'],
  ['Jornada del conductor', 'Parada activa, siguiente acción y registro de evento.'],
  ['Portal de cliente', 'Guías propias, estado y asistente demostrativo.'],
  ['Administración', 'Usuarios, roles, flota y catálogos de cobertura.'],
];

const ROADMAP = [
  ['01', 'Estructura y descubrimiento', 'Requerimientos, flujos, modelo y wireframes validados.'],
  ['02', 'API y persistencia', 'Contratos REST, autenticación, permisos e integridad referencial.'],
  ['03', 'Interfaz y demostradores', 'React web, vistas por rol, tracking y módulos IA simulados.'],
  ['04', 'Validación', 'Pruebas UAT, revisión de datos, rendimiento y documentación.'],
];

const SOURCES = [
  'BD_FLUX.sql — esquema MySQL y registros de referencia.',
  'flux_modelo_relacional.pdf — entidades, llaves y normalización.',
  'flux_diagrama relacional.pdf — relaciones y cardinalidades.',
  'Diseño_Colecciones_Firebase_Flux.pdf — colecciones y subcolección de seguimiento.',
  'GA5-220501095-AA1-EV07_MapaNavegacion_FLUX.pdf — mapa jerárquico y vistas móviles.',
  'FLUX_GA5-220501095-AA1-EV08_Maquetacion_XML.pdf — autenticación y componentes UI Android.',
  'flux mapa mental.pdf — objetivos, usuarios, tecnología e impacto esperado.',
  'GA10-240201529-AA2-EV02_LeanCanvas_FLUX.pdf — problema, propuesta de valor y mercado.',
  'GA10-240201529-AA3-EV01_PlanNegocio_FLUX_Contreras_Tello.pdf — precios y proyección financiera.',
  'FLUX_Propuesta_Investigacion_1.xlsx — metodología, encuesta, UAT y resultados declarados.',
  'Evidencia_GA6-220501096-AA3-EV01__Seleccion_de_herramientas_para-prototipado.pdf — configuración Firebase y SDK.',
];

const DOMAIN_ENTITIES = [
  ['Identidad', 'Rol · Usuario'],
  ['Cobertura', 'Ciudad · Ruta'],
  ['Activos', 'Vehículo · Sensor'],
  ['Operación', 'Envío · Paquete · Seguimiento'],
];

const API_CONTRACTS = [
  ['GET', '/api/envios', 'Consultar y filtrar guías'],
  ['POST', '/api/envios', 'Crear envío y sus paquetes'],
  ['PATCH', '/api/envios/:id/estado', 'Validar transición y registrar evento'],
  ['GET', '/api/tracking/:codigo', 'Consultar cronología por guía'],
  ['GET', '/api/flota', 'Consultar disponibilidad y sensores'],
  ['POST', '/api/rutas/optimizar', 'Solicitar recorrido sugerido'],
];

function SectionHeading({ eyebrow, title, children }) {
  return (
    <header className="arch-section-heading">
      <span className="eyebrow">{eyebrow}</span>
      <h2>{title}</h2>
      {children && <p>{children}</p>}
    </header>
  );
}

function ArchitectureMap() {
  return (
    <div className="arch-map" aria-label="Diagrama lógico de arquitectura">
      <article className="arch-map-node arch-map-client">
        <span className="arch-map-label">Experiencias</span>
        <strong>React 19 · Vite</strong>
        <p>Web adaptable · React Router · vistas por rol</p>
      </article>
      <span className="arch-map-arrow" aria-hidden="true">↓ REST / JSON</span>
      <article className="arch-map-node arch-map-api">
        <span className="arch-map-label">Aplicación modular</span>
        <strong>Express 5 · API REST</strong>
        <p>Rutas HTTP · validación · autorización · servicios de dominio</p>
      </article>
      <div className="arch-map-branches">
        <article className="arch-map-node">
          <span className="arch-map-label">Persistencia principal</span>
          <strong>PostgreSQL</strong>
          <p>Operación, usuarios, envíos y transacciones</p>
        </article>
        <article className="arch-map-node">
          <span className="arch-map-label">Integración futura</span>
          <strong>Firebase / Maps</strong>
          <p>Identidad gestionada, telemetría y geocodificación</p>
        </article>
        <article className="arch-map-node">
          <span className="arch-map-label">Adaptadores de dominio</span>
          <strong>Rutas · Demanda · Chat</strong>
          <p>Reglas de demostración hoy; proveedores reales después</p>
        </article>
      </div>
    </div>
  );
}

export default function ArquitecturaPage() {
  useDocumentTitle(
    'Propuesta técnica y arquitectura | FLUX Logistic',
    'Requisitos, objetivos de negocio y arquitectura propuesta para el prototipo FLUX Logistic.'
  );

  return (
    <main id="main-content" className="architecture-page">
      <section className="arch-hero">
        <div className="container arch-hero-grid">
          <div>
            <span className="eyebrow">Propuesta de arquitectura · MVP / PoC</span>
            <h1>Una operación logística, vista de principio a fin.</h1>
            <p>
              FLUX conecta despacho, flota, conductor y cliente en un solo flujo.
              Este prototipo prioriza arquitectura de información e integridad del dominio;
              las integraciones de producción se incorporan después de validar la experiencia.
            </p>
            <div className="hero-actions">
              <Link to="/prototipo" className="btn btn-primary">Explorar consola</Link>
              <a className="btn btn-ghost" href="#alcance">Ver alcance MVP</a>
            </div>
          </div>
          <aside className="arch-hero-card">
            <span className="arch-map-label">Decisión de diseño</span>
            <strong>Una fuente de verdad para la operación.</strong>
            <p>
              PostgreSQL conserva los datos transaccionales. Firebase se reserva para identidad
              administrada o telemetría en vivo, evitando duplicar estados de envío entre bases.
            </p>
            <div className="arch-hero-tags">
              <span>React</span><span>Express</span><span>PostgreSQL</span>
            </div>
          </aside>
        </div>
      </section>

      <section className="section-block">
        <div className="container">
          <SectionHeading eyebrow="Lectura estratégica" title="El problema es de visibilidad y coordinación">
            Los documentos convergen en pymes colombianas de transporte y última milla que hoy dependen
            de hojas de cálculo, llamadas y herramientas fragmentadas. La oportunidad es hacer más
            eficiente una operación existente, no sumar otro sistema aislado.
          </SectionHeading>
          <div className="arch-stats">
            <article className="arch-stat"><strong>84%</strong><span>usa herramientas no especializadas en el diagnóstico documentado</span></article>
            <article className="arch-stat"><strong>92%</strong><span>no ofrece rastreo en tiempo real, según la hoja de análisis</span></article>
            <article className="arch-stat"><strong>5–10</strong><span>empresas piloto propuestas para validar el producto</span></article>
            <article className="arch-stat"><strong>≥ 4/5</strong><span>usabilidad objetivo para las pruebas UAT</span></article>
          </div>
          <p className="arch-caveat">
            Las cifras de diagnóstico y UAT son resultados declarados en la matriz de investigación;
            antes de usarlas como evidencia comercial se deben revisar los registros de encuesta,
            el protocolo aplicado y la muestra.
          </p>
        </div>
      </section>

      <section id="alcance" className="section-block section-surface">
        <div className="container">
          <SectionHeading eyebrow="Requisitos priorizados" title="Validar primero los recorridos críticos">
            El MVP mantiene datos de demostración controlados y pone el foco en estados explícitos,
            relaciones consistentes y una experiencia útil para cada persona.
          </SectionHeading>
          <div className="arch-requirements">
            {REQUIREMENTS.map((item) => (
              <article className="flux-card arch-requirement" key={item.title}>
                <div className="arch-requirement-top">
                  <span className={`arch-priority ${item.priority === 'MVP' ? 'is-mvp' : ''}`}>{item.priority}</span>
                  <span className="arch-evidence">{item.evidence}</span>
                </div>
                <h3>{item.title}</h3>
                <p>{item.detail}</p>
              </article>
            ))}
          </div>
          <div className="arch-scope-note">
            <div>
              <h3>Dentro del prototipo</h3>
              <p>Flujos por rol, filtros, estados locales, ruta demostrativa, consultas guiadas y datos sintéticos.</p>
            </div>
            <div>
              <h3>Fuera de alcance por ahora</h3>
              <p>GPS en vivo, cálculo vial garantizado, pagos, predicción productiva, mensajería automática y operación multiempresa real.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="section-block">
        <div className="container">
          <SectionHeading eyebrow="Flujo de información" title="De una solicitud a una entrega trazable">
            Cada cambio de estado debe dejar historial; una coordenada o una predicción no reemplazan
            la confirmación operativa de la entrega.
          </SectionHeading>
          <ol className="arch-flow">
            {FLOWS.map((item) => (
              <li key={item.step}>
                <span>{item.step}</span>
                <h3>{item.title}</h3>
                <p>{item.detail}</p>
              </li>
            ))}
          </ol>
          <div className="arch-state-line">
            <strong>Máquina de estados del envío</strong>
            <div className="arch-state-values" aria-label="Estados del envío">
              <span>Pendiente</span><b>→</b><span>Asignado</span><b>→</b><span>En tránsito</span><b>→</b><span>Entregado / Fallido</span>
            </div>
            <p>Guardar cada transición con fecha, actor y evento de seguimiento; no sobrescribir la trazabilidad.</p>
          </div>
        </div>
      </section>

      <section className="section-block section-surface">
        <div className="container">
          <SectionHeading eyebrow="Arquitectura técnica" title="Monolito modular ahora; límites claros para crecer">
            La aplicación existente ya usa React, Vite, React Router y Express. Se conserva esa base
            para entregar el prototipo ágilmente y se separan responsabilidades sin introducir
            microservicios prematuros.
          </SectionHeading>
          <ArchitectureMap />
          <div className="arch-principles">
            <article><h3>SOLID y adaptadores</h3><p>Controladores delgados, servicios de dominio y puertos para persistencia, rutas y notificaciones. Invertir dependencias permite sustituir dobles de demo por proveedores reales.</p></article>
            <article><h3>Integridad e aislamiento</h3><p>FK, unicidad de guías y placas, transacciones de asignación, control de rol en servidor y tenant en cada consulta.</p></article>
            <article><h3>Seguridad y privacidad</h3><p>Autenticación administrada o sesiones seguras, secretos solo en servidor, minimización de datos y tratamiento conforme a Ley 1581.</p></article>
            <article><h3>Errores observables</h3><p>Estados de carga, error y vacío en interfaz; logs y códigos HTTP explícitos; sin datos de muestra como fallback silencioso.</p></article>
          </div>
          <div className="arch-data-api">
            <article className="flux-card">
              <span className="eyebrow">Modelo de dominio · 9 entidades</span>
              <h3>Relacional normalizado como registro canónico</h3>
              <div className="arch-entities">
                {DOMAIN_ENTITIES.map(([group, entities]) => (
                  <div key={group}><strong>{group}</strong><span>{entities}</span></div>
                ))}
              </div>
              <p>
                Conservar PK/FK, códigos únicos y estados validados. Incorporar organización
                y pertenencia de usuario antes del SaaS multiempresa; aplicar el tenant en
                todas las consultas y relaciones.
              </p>
            </article>
            <article className="flux-card">
              <span className="eyebrow">API REST · contratos del prototipo</span>
              <h3>Operaciones explícitas y auditables</h3>
              <ul className="arch-endpoints">
                {API_CONTRACTS.map(([method, path, detail]) => (
                  <li key={`${method}-${path}`}>
                    <code>{method}</code><code>{path}</code><span>{detail}</span>
                  </li>
                ))}
              </ul>
              <p>
                Una actualización de estado debe validar actor y transición, guardar el cambio
                junto con su evento en una transacción y devolver el recurso actualizado.
              </p>
            </article>
          </div>
          <p className="arch-stack-decision">
            <strong>Por qué este stack:</strong> React/Vite y Express reutilizan la base que ya compila
            y mantienen un solo despliegue durante el PoC. PostgreSQL aporta relaciones y transacciones
            del dominio. Si el optimizador o la predicción justifican Python, se extrae después un
            servicio FastAPI detrás del mismo contrato; Firebase/Maps y WhatsApp permanecen tras adaptadores.
          </p>
        </div>
      </section>

      <section className="section-block">
        <div className="container">
          <SectionHeading eyebrow="Arquitectura de interfaz" title="Ocho vistas, tres recorridos principales">
            Navegación jerárquica en web con atajos de consola; referencia móvil con barra inferior
            de cinco secciones y adaptación a navegación lateral en pantallas amplias.
          </SectionHeading>
          <div className="arch-screens">
            {SCREENS.map(([title, detail], index) => (
              <article key={title}>
                <span>{String(index + 1).padStart(2, '0')}</span>
                <h3>{title}</h3>
                <p>{detail}</p>
              </article>
            ))}
          </div>
          <div className="arch-ux-note">
            <strong>UX como criterio de aceptación</strong>
            <p>Contraste WCAG AA, foco visible, teclado y lector de pantalla; controles táctiles de 44–48 px, estados vacíos útiles y confirmación antes de acciones irreversibles.</p>
          </div>
        </div>
      </section>

      <section className="section-block section-surface">
        <div className="container">
          <SectionHeading eyebrow="Evolución ágil" title="Entregas pequeñas con una validación clara">
            Sprints de dos semanas dentro de las cuatro fases documentadas. El orden permite probar
            la estructura con usuarios antes de invertir en mapas, modelos de IA o automatización.
          </SectionHeading>
          <ol className="arch-roadmap">
            {ROADMAP.map(([step, title, detail]) => (
              <li key={step}>
                <span>{step}</span>
                <div><h3>{title}</h3><p>{detail}</p></div>
              </li>
            ))}
          </ol>
          <div className="arch-success">
            <div><strong>UAT</strong><span>≥ 4/5 de usabilidad</span></div>
            <div><strong>Rutas</strong><span>comparar km vs. línea base; meta ≥ 15%</span></div>
            <div><strong>API</strong><span>p95 &lt; 500 ms como objetivo técnico de validación</span></div>
            <div><strong>Datos</strong><span>100% de asignaciones y cambios de estado trazables</span></div>
          </div>
        </div>
      </section>

      <section className="section-block">
        <div className="container arch-integrity">
          <div>
            <SectionHeading eyebrow="Control de consistencia" title="Decisiones que los documentos aún deben cerrar">
              La arquitectura evita convertir diferencias entre evidencias en supuestos invisibles.
            </SectionHeading>
          </div>
          <ul className="arch-review-list">
            <li><strong>Precios:</strong> el sitio decía $45.000 / $75.000 por vehículo; el plan de negocio define $180.000 / $260.000 y una implementación de $3.500.000. La página comercial ahora usa el plan de negocio como referencia.</li>
            <li><strong>Datos:</strong> el SQL relacional tiene nueve entidades; Firestore plantea ocho colecciones más seguimientos anidados. Elegir un sistema transaccional canónico y reservar la base en tiempo real para telemetría.</li>
            <li><strong>Alcance:</strong> mapa mental, Lean Canvas y matriz incluyen IA, móvil y automatización; validarlos todos a la vez excede un PoC. En esta fase son contratos/adaptadores demostrativos, no promesas de operación real.</li>
            <li><strong>Resultados:</strong> la propuesta menciona 15–30%, 22% en simulación y diferentes umbrales de UAT. Documentar fuente, muestra y método antes de publicar cualquiera como logro comprobado.</li>
          </ul>
        </div>
      </section>

      <section className="section-block section-surface">
        <div className="container">
          <details className="arch-sources">
            <summary>Ver las 11 evidencias analizadas</summary>
            <ul>
              {SOURCES.map((source) => <li key={source}>{source}</li>)}
            </ul>
          </details>
        </div>
      </section>

      <section className="section-block arch-final-cta">
        <div className="container">
          <div>
            <span className="eyebrow">Siguiente paso</span>
            <h2>Explora los flujos con datos de demostración.</h2>
            <p>Cambia de rol y recorre el despacho, la jornada del conductor y el portal del cliente.</p>
          </div>
          <Link to="/prototipo" className="btn btn-primary">Abrir consola FLUX</Link>
        </div>
      </section>
    </main>
  );
}
