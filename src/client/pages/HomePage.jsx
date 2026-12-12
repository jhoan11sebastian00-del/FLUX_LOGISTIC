import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import ContactForm from '../components/ContactForm.jsx';
import {
  ArrowRightIcon,
  ChartIcon,
  ChatIcon,
  CheckIcon,
  CpuIcon,
  LayersIcon,
  PhoneIcon,
  PinIcon,
} from '../components/Icons.jsx';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';

const SECTION_TITLES = {
  inicio: 'FLUX Logistic | Optimización Logística con IA',
  'que-es-flux': 'Qué es FLUX | FLUX Logistic',
  funcionalidades: 'Funcionalidades del Sistema | FLUX Logistic',
  'como-funciona': 'Cómo Funciona la App | FLUX Logistic',
  planes: 'Planes SaaS en COP | FLUX Logistic',
  contacto: 'Solicitar Demostración | FLUX Logistic',
};

const FEATURES = [
  {
    icon: CpuIcon,
    accent: 'accent',
    title: 'Optimización de Rutas con IA',
    desc: 'Organiza las entregas diarias en el orden más eficiente según direcciones y congestión urbana.',
  },
  {
    icon: PinIcon,
    accent: 'teal',
    title: 'Seguimiento en Tiempo Real',
    desc: 'Ubicación GPS de cada vehículo de la flota y estado actualizado del paquete en vivo.',
  },
  {
    icon: ChartIcon,
    accent: 'amber',
    title: 'Predicción de Demanda',
    desc: 'Proyecciones para anticipar días de mayor volumen de envíos y dimensionar conductores.',
  },
  {
    icon: ChatIcon,
    accent: 'accent',
    title: 'Chatbot de Soporte',
    desc: 'Respuestas automáticas a los clientes sobre el estado de su envío por WhatsApp y Web.',
  },
  {
    icon: PhoneIcon,
    accent: 'teal',
    title: 'Web Admin + App Móvil',
    desc: 'Panel web para despachar pedidos y aplicación móvil para que el conductor siga su ruta.',
  },
  {
    icon: LayersIcon,
    accent: 'amber',
    title: 'Suscripción SaaS',
    desc: 'Pago mensual por vehículo registrado con tarifas transparentes en pesos colombianos (COP).',
  },
];

const STEPS = [
  {
    num: '01',
    title: 'Carga de Pedidos',
    desc: 'La empresa ingresa las direcciones de los clientes y ventanas de entrega.',
  },
  {
    num: '02',
    title: 'Cálculo de la Ruta Óptima',
    desc: 'El algoritmo genera el mapa con el recorrido más corto y rápido.',
  },
  {
    num: '03',
    title: 'Envío a la App del Conductor',
    desc: 'El conductor abre su aplicación móvil y navega parada por parada.',
  },
  {
    num: '04',
    title: 'Confirmación de Entrega',
    desc: 'Registro digital con firma o foto cuando el cliente recibe el paquete.',
  },
];

export default function HomePage() {
  const [activeTitle, setActiveTitle] = useState(SECTION_TITLES.inicio);

  useDocumentTitle(
    activeTitle,
    'Plataforma SaaS con IA para optimizar rutas de última milla, reducir combustible y rastrear flotas en Colombia.'
  );

  // Actualiza el título único del documento según la sección visible al hacer scroll
  useEffect(() => {
    const sections = Object.keys(SECTION_TITLES)
      .map((id) => document.getElementById(id))
      .filter(Boolean);

    if (sections.length === 0 || !('IntersectionObserver' in window)) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

        if (visible?.target?.id && SECTION_TITLES[visible.target.id]) {
          setActiveTitle(SECTION_TITLES[visible.target.id]);
        }
      },
      { threshold: [0.3, 0.55], rootMargin: '-10% 0px -35% 0px' }
    );

    sections.forEach((sec) => observer.observe(sec));
    return () => observer.disconnect();
  }, []);

  return (
    <main id="main-content">
      {/* 1. HERO ESTILO APPLE / SPACEX */}
      <section id="inicio" className="hero-section">
        <div className="container hero-grid">
          <div className="hero-copy">
            <span className="eyebrow">Inteligencia Artificial · Última Milla</span>
            <h1 className="hero-title">
              FLUX Logistic.
              <span className="hero-subtitle">Precisión orbital para tu flota pyme.</span>
            </h1>
            <p className="hero-lead">
              Plataforma de optimización logística para empresas de transporte y mensajería en Colombia. Reduce costos de gasolina, planifica rutas inteligentes y ofrece rastreo en tiempo real.
            </p>
            <div className="hero-actions">
              <Link to="/login" className="btn btn-primary">
                Ingresar al panel <ArrowRightIcon />
              </Link>
              <a href="#planes" className="btn btn-ghost">
                Ver Planes
              </a>
            </div>

            <dl className="telemetry-strip" aria-label="Indicadores clave de rendimiento">
              <div className="telemetry-item">
                <dt>Ahorro combustible</dt>
                <dd>-28%</dd>
              </div>
              <div className="telemetry-item">
                <dt>Entregas a tiempo</dt>
                <dd>96%</dd>
              </div>
              <div className="telemetry-item">
                <dt>Cobertura</dt>
                <dd>BOG · MDE · CLO</dd>
              </div>
            </dl>
          </div>

          <div className="hero-media">
            <div className="media-frame media-frame-portrait">
              <img
                src="/img/flux-banner.webp"
                alt="Panel e infraestructura logística inteligente FLUX Logistic"
                width="576"
                height="1024"
                fetchPriority="high"
                loading="eager"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 2. QUÉ ES FLUX */}
      <section id="que-es-flux" className="section-block">
        <div className="container split-grid">
          <div className="split-copy">
            <span className="eyebrow">Solución Pyme Colombia</span>
            <h2 className="section-title">¿Qué es FLUX?</h2>
            <p>
              FLUX es un sistema diseñado para resolver los cuellos de botella logísticos de las pymes colombianas en ciudades como Cali, Bogotá y Medellín.
            </p>
            <p>
              Aplica algoritmos de optimización para calcular la mejor secuencia de entrega, evitando trancones y reduciendo horas muertas en carretera.
            </p>
            <ul className="check-list">
              <li>
                <CheckIcon className="icon-teal" />
                <span><strong>Ahorro en combustible:</strong> rutas más cortas y ordenadas.</span>
              </li>
              <li>
                <CheckIcon className="icon-teal" />
                <span><strong>Visibilidad total:</strong> ubicación GPS de los pedidos en vivo.</span>
              </li>
              <li>
                <CheckIcon className="icon-teal" />
                <span><strong>Fácil de adoptar:</strong> panel web para administradores y app para conductores.</span>
              </li>
            </ul>
          </div>

          <figure className="media-figure">
            <img
              src="/img/mapa-cobertura.webp"
              alt="Mapa de cobertura logística nacional en Bogotá, Medellín y Cali"
              width="1024"
              height="576"
              loading="lazy"
            />
            <figcaption>Cobertura nacional y telemetría satelital GPS / IoT</figcaption>
          </figure>
        </div>
      </section>

      {/* 3. FUNCIONALIDADES */}
      <section id="funcionalidades" className="section-block section-surface">
        <div className="container">
          <header className="section-header">
            <span className="eyebrow">Arquitectura Modular</span>
            <h2 className="section-title">Funcionalidades del Sistema</h2>
            <p className="section-lead">
              Módulos diseñados para controlar la operación diaria sin complejidad innecesaria.
            </p>
          </header>

          <div className="cards-grid">
            {FEATURES.map((feat) => {
              const Icon = feat.icon;
              return (
                <article key={feat.title} className="flux-card feature-card">
                  <div className={`icon-badge icon-badge-${feat.accent}`}>
                    <Icon />
                  </div>
                  <h3>{feat.title}</h3>
                  <p>{feat.desc}</p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. CÓMO FUNCIONA & APP MÓVIL */}
      <section id="como-funciona" className="section-block">
        <div className="container split-grid">
          <div className="split-copy">
            <span className="eyebrow">Flujo Operativo</span>
            <h2 className="section-title">¿Cómo Funciona?</h2>
            <ol className="steps-list">
              {STEPS.map((step) => (
                <li key={step.num} className="step-item">
                  <span className="step-num" aria-hidden="true">{step.num}</span>
                  <div>
                    <h3>{step.title}</h3>
                    <p>{step.desc}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          <figure className="media-figure media-figure-app">
            <img
              src="/img/app-movil.webp"
              alt="Aplicación móvil FLUX para conductores con rutas paso a paso"
              width="748"
              height="1024"
              loading="lazy"
            />
            <figcaption>App móvil para conductores con alertas y confirmación en tiempo real</figcaption>
          </figure>
        </div>
      </section>

      {/* 5. PLANES SAAS */}
      <section id="planes" className="section-block section-surface">
        <div className="container">
          <header className="section-header">
            <span className="eyebrow">Modelo SaaS Transparente</span>
            <h2 className="section-title">Planes de Suscripción</h2>
            <p className="section-lead">Tarifas mensuales por vehículo en pesos colombianos (COP)</p>
          </header>

          <div className="pricing-grid">
            <article className="flux-card pricing-card">
              <h3>Plan Básico</h3>
              <p className="price">
                $180.000 <span>COP / mes / vehículo</span>
              </p>
              <p className="price-note">Implementación inicial desde $3.500.000 COP por empresa.</p>
              <ul className="check-list">
                <li><CheckIcon className="icon-teal" /> Optimización de rutas básica</li>
                <li><CheckIcon className="icon-teal" /> App móvil para conductores</li>
                <li><CheckIcon className="icon-teal" /> Seguimiento GPS estándar</li>
                <li><CheckIcon className="icon-teal" /> Soporte por correo</li>
              </ul>
              <Link to="/contacto" className="btn btn-outline btn-block">
                Seleccionar Plan
              </Link>
            </article>

            <article className="flux-card pricing-card pricing-featured">
              <span className="pill-recommended">Recomendado</span>
              <h3>Plan Profesional</h3>
              <p className="price">
                $260.000 <span>COP / mes / vehículo</span>
              </p>
              <p className="price-note">Implementación inicial desde $3.500.000 COP por empresa.</p>
              <ul className="check-list">
                <li><CheckIcon className="icon-teal" /> <strong>Todo lo del Plan Básico</strong></li>
                <li><CheckIcon className="icon-teal" /> Re-optimización en vivo</li>
                <li><CheckIcon className="icon-teal" /> Predicción de demanda con IA</li>
                <li><CheckIcon className="icon-teal" /> Chatbot para WhatsApp</li>
                <li><CheckIcon className="icon-teal" /> Soporte prioritario 24/7</li>
              </ul>
              <Link to="/contacto" className="btn btn-primary btn-block">
                Seleccionar Plan
              </Link>
            </article>

            <article className="flux-card pricing-card">
              <h3>Empresas Grandes</h3>
              <p className="price">A Medida</p>
              <p className="price-note">Para flotas de más de 20 vehículos</p>
              <ul className="check-list">
                <li><CheckIcon className="icon-teal" /> Integración personalizada (ERP / API)</li>
                <li><CheckIcon className="icon-teal" /> Sensores IoT de temperatura</li>
                <li><CheckIcon className="icon-teal" /> Asesor técnico dedicado</li>
              </ul>
              <Link to="/contacto" className="btn btn-outline btn-block">
                Contactar Asesor
              </Link>
            </article>
          </div>
          <p className="pricing-volume-note">
            Más de 20 vehículos: descuento por volumen del 10% sobre la suscripción mensual.
            Valores de referencia del plan de negocio; sujetos a validación comercial.
          </p>
        </div>
      </section>

      {/* 6. CONTACTO RÁPIDO */}
      <section id="contacto" className="section-block">
        <div className="container narrow-container">
          <header className="section-header">
            <span className="eyebrow">Demo Sin Costo</span>
            <h2 id="home-contact-heading" className="section-title">
              Solicitar Información o Demostración
            </h2>
            <p className="section-lead">
              Déjanos tus datos para coordinar una prueba con tu flota de transporte.
            </p>
          </header>

          <div className="flux-card form-card">
            <ContactForm compact headingId="home-contact-heading" />
          </div>
        </div>
      </section>
    </main>
  );
}
