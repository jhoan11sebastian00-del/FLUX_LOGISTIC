export function Spinner({ label = 'Cargando...' }) {
  return (
    <span className="spinner-wrap" role="status" aria-live="polite">
      <span className="spinner" aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}

export function PageLoader({ message = 'Cargando módulo...' }) {
  return (
    <div className="page-loader" role="status" aria-live="polite">
      <div className="loader-card">
        <span className="spinner spinner-lg" aria-hidden="true" />
        <p className="loader-text">{message}</p>
      </div>
    </div>
  );
}

export function DashboardSkeleton() {
  return (
    <div className="dashboard-skeleton" aria-busy="true" aria-label="Cargando datos del panel">
      <div className="metrics-grid">
        {[1, 2, 3, 4].map((n) => (
          <div key={n} className="flux-card skeleton-card">
            <div className="skeleton-line skeleton-sm" />
            <div className="skeleton-line skeleton-lg" />
          </div>
        ))}
      </div>
      <div className="flux-card skeleton-table">
        <div className="skeleton-line skeleton-md" />
        <div className="skeleton-line" />
        <div className="skeleton-line" />
        <div className="skeleton-line" />
      </div>
    </div>
  );
}
