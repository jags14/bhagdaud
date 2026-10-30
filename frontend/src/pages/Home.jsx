import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { getDashboardFeed, getCurrentWeek } from '../api/dashboardApi.js';
import { createActivity, getMyActivities } from '../api/activityApi.js';
import StartActivityCard from '../components/StartActivityCard.jsx';
import WeekSummary from '../components/WeekSummary.jsx';
import ActivityCard from '../components/ActivityCard.jsx';
import { defaultActivityTitle } from '../utils/activity.js';

export default function Home() {
  const { user, token, logout } = useAuth();
  const navigate = useNavigate();
  const [week, setWeek] = useState(null);
  const [feed, setFeed] = useState([]);
  const [loading, setLoading] = useState(true);
  const [starting, setStarting] = useState(false);
  const [inProgress, setInProgress] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;

    async function loadDashboard() {
      setLoading(true);
      setError('');
      try {
        const [weekResult, feedResult, activitiesResult] = await Promise.all([
          getCurrentWeek(token),
          getDashboardFeed(token),
          getMyActivities(token, { page: 1, limit: 8 }),
        ]);
        if (cancelled) {
          return;
        }
        setWeek(weekResult.data);
        setFeed(feedResult.data || []);
        const live = (activitiesResult.data || []).find(
          (activity) => activity.status === 'IN_PROGRESS'
        );
        setInProgress(live || null);
      } catch (err) {
        if (!cancelled) {
          setError(err.message);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadDashboard();
    return () => {
      cancelled = true;
    };
  }, [token]);

  async function handleStart(activityType) {
    setStarting(true);
    setError('');
    try {
      const title = defaultActivityTitle(activityType);
      const result = await createActivity(token, { activityType, title });
      const activity = result.data;
      navigate(`/record/${activity.id}`, { state: { activity } });
    } catch (err) {
      setError(err.message);
      setStarting(false);
    }
  }

  function handleResume() {
    if (!inProgress) {
      return;
    }
    navigate(`/record/${inProgress.id}`, { state: { activity: inProgress } });
  }

  return (
    <div className="home-page">
      <header className="home-header">
        <div className="home-brand">
          <span className="home-brand__icon" aria-hidden="true">
            🏃
          </span>
          <span className="home-brand__name">BhagDaud</span>
        </div>
        <div className="home-header__user">
          <span>{user?.username}</span>
          <button type="button" className="btn btn--ghost" onClick={logout}>
            Sign out
          </button>
        </div>
      </header>

      <main className="dashboard">
        {error && (
          <div className="auth-alert auth-alert--error" role="alert">
            {error}
          </div>
        )}

        <StartActivityCard
          onStart={handleStart}
          starting={starting}
          inProgressActivity={inProgress}
          onResume={handleResume}
        />

        <WeekSummary summary={week} loading={loading} />

        <section className="feed-section">
          <h2>Recent activities</h2>
          {loading && <p className="feed-empty">Loading your feed…</p>}
          {!loading && feed.length === 0 && (
            <p className="feed-empty">No completed activities yet. Start your first run.</p>
          )}
          <div className="feed-list">
            {feed.map((activity) => (
              <ActivityCard
                key={activity.id}
                activity={activity}
                athleteName={user?.username}
              />
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
