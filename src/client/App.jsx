import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import ErrorBoundary from './components/ErrorBoundary.jsx';
import Footer from './components/Footer.jsx';
import { PageLoader } from './components/LoadingState.jsx';
import Navbar from './components/Navbar.jsx';
import { AuthProvider } from './hooks/useAuth.jsx';

// Code-splitting por ruta: solo descarga el JS necesario para la vista activa
const HomePage = lazy(() => import('./pages/HomePage.jsx'));
const NosotrosPage = lazy(() => import('./pages/NosotrosPage.jsx'));
const ContactoPage = lazy(() => import('./pages/ContactoPage.jsx'));
const AuthPage = lazy(() => import('./pages/AuthPage.jsx'));
const MenuPage = lazy(() => import('./pages/MenuPage.jsx'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage.jsx'));

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <div className="app-shell">
          <a className="skip-link" href="#main-content">
            Saltar al contenido principal
          </a>
          <Navbar />
          <div className="app-content">
            <Suspense fallback={<PageLoader message="Cargando vista..." />}>
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/nosotros" element={<NosotrosPage />} />
                <Route path="/contacto" element={<ContactoPage />} />
                <Route path="/login" element={<AuthPage initialTab="login" />} />
                <Route path="/registro" element={<AuthPage initialTab="registro" />} />
                <Route path="/menu" element={<MenuPage />} />
                <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </Suspense>
          </div>
          <Footer />
        </div>
      </AuthProvider>
    </ErrorBoundary>
  );
}
