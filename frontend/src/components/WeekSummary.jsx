import { formatDistance, formatDuration } from '../utils/format.js';

export default function WeekSummary({ summary, loading }) {
  const distance = summary?.totalDistance ?? 0;
  const count = summary?.numberOfActivities ?? 0;
  const duration = summary?.totalDuration ?? 0;

  return (
    <section className="dash-card week-card">
      <p className="dash-card__eyebrow">This week</p>
      <h2>Weekly summary</h2>
      <div className="week-card__stats">
        <div>
          <span className="week-card__label">Distance</span>
          <strong>{loading ? '—' : formatDistance(distance)}</strong>
        </div>
        <div>
          <span className="week-card__label">Activities</span>
          <strong>{loading ? '—' : count}</strong>
        </div>
        <div>
          <span className="week-card__label">Total time</span>
          <strong>{loading ? '—' : formatDuration(duration)}</strong>
        </div>
      </div>
    </section>
  );
}
