import { Link } from 'react-router-dom';

export default function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <div className="auth-page">
      <div className="auth-bg" aria-hidden="true">
        <div className="auth-bg__orb auth-bg__orb--1" />
        <div className="auth-bg__orb auth-bg__orb--2" />
        <div className="auth-bg__grid" />
      </div>

      <div className="auth-shell">
        <header className="auth-brand">
          <Link to="/login" className="auth-brand__link">
            <span className="auth-brand__icon" aria-hidden="true">
              🏃
            </span>
            <span className="auth-brand__name">BhagDaud</span>
          </Link>
          <p className="auth-brand__tagline">Run. Track. Repeat.</p>
        </header>

        <main className="auth-card">
          <div className="auth-card__header">
            <h1>{title}</h1>
            {subtitle && <p>{subtitle}</p>}
          </div>
          {children}
        </main>

        {footer && <footer className="auth-footer">{footer}</footer>}
      </div>
    </div>
  );
}
