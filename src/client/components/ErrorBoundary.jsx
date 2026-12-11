import { Component } from 'react';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errorMessage: error?.message || 'Error inesperado en la interfaz.',
    };
  }

  componentDidCatch(error, info) {
    console.error('[FLUX ErrorBoundary]', error, info);
  }

  handleReset = () => {
    this.setState({ hasError: false, errorMessage: '' });
    window.location.href = '/';
  };

  render() {
    if (this.state.hasError) {
      return (
        <main className="container error-boundary-view">
          <section className="flux-card error-card" role="alert">
            <span className="eyebrow eyebrow-error">Fallo recuperable del sistema</span>
            <h1>Algo no salió como esperábamos</h1>
            <p className="lead-muted">
              Ocurrió un error al renderizar esta vista. Tus datos guardados en el servidor están seguros.
            </p>
            <p className="error-detail">Detalle: {this.state.errorMessage}</p>
            <div className="hero-actions">
              <button type="button" className="btn btn-primary" onClick={this.handleReset}>
                Volver al inicio
              </button>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => window.location.reload()}
              >
                Recargar página
              </button>
            </div>
          </section>
        </main>
      );
    }

    return this.props.children;
  }
}
