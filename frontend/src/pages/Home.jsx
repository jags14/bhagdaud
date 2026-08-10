import { useAuth } from '../context/AuthContext.jsx';

export default function Home() {
  const { user, logout } = useAuth();

  return (
    <div className="home-page">
      <header className="home-header">
        <div className="home-brand">
          <span className="home-brand__icon" aria-hidden="true">
            🏃
          </span>
          <span className="home-brand__name">BhagDaud</span>
        </div>
        <button type="button" className="btn btn--ghost" onClick={logout}>
          Sign out
        </button>
      </header>

      <main className="home-main">
        <section className="welcome-card">
          <p className="welcome-card__eyebrow">You&apos;re in</p>
          <h1>Hey, {user?.username}!</h1>
          <p className="welcome-card__email">{user?.email}</p>
          <p className="welcome-card__hint">
            Your dashboard is coming soon. For now, you&apos;re authenticated and
            ready to track runs.
          </p>
        </section>
      </main>
    </div>
  );
}
