import { formatDistance, formatDuration, formatPace } from '../utils/format.js';

export default function ActivityCard({ activity, athleteName }) {
  return (
    <article className="activity-card">
      <header className="activity-card__header">
        <div className="activity-card__avatar" aria-hidden="true">
          {(athleteName || 'A').slice(0, 1).toUpperCase()}
        </div>
        <div>
          <p className="activity-card__name">{athleteName}</p>
          <p className="activity-card__when">
            {activity.started_at
              ? new Date(activity.started_at).toLocaleString(undefined, {
                  weekday: 'short',
                  hour: 'numeric',
                  minute: '2-digit',
                })
              : 'Completed'}
          </p>
        </div>
      </header>

      <div className="activity-card__title-row">
        <h3>{activity.title || 'Activity'}</h3>
        <span>{formatDistance(activity.distance_meters)}</span>
      </div>

      <div className="activity-card__metrics">
        <span>{formatDuration(activity.duration_seconds)}</span>
        <span>{formatPace(activity.average_pace)} /km</span>
      </div>

      <div className="activity-card__map-placeholder" aria-hidden="true">
        <span>Route preview</span>
      </div>
    </article>
  );
}
