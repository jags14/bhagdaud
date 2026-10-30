import { useState } from 'react';
import RunnerGlyph from './RunnerGlyph.jsx';
import { ACTIVITY_TYPES } from '../utils/activity.js';

export default function StartActivityCard({
  onStart,
  starting,
  inProgressActivity,
  onResume,
}) {
  const [activityType, setActivityType] = useState('run');

  if (inProgressActivity) {
    return (
      <section className="dash-card start-card">
        <RunnerGlyph className="start-card__glyph" />
        <div className="start-card__copy">
          <p className="dash-card__eyebrow">In progress</p>
          <h2>
            {inProgressActivity.title || 'Live activity'}
          </h2>
          <p className="start-card__hint">
            You have an activity already recording. Jump back in to keep tracking.
          </p>
        </div>
        <button type="button" className="btn btn--cta" onClick={onResume}>
          Resume activity
        </button>
      </section>
    );
  }

  return (
    <section className="dash-card start-card">
      <RunnerGlyph className="start-card__glyph" />
      <div className="start-card__copy">
        <p className="dash-card__eyebrow">Ready when you are</p>
        <h2>Start an activity</h2>
        <p className="start-card__hint">
          GPS tracking begins as soon as you hit start. Pick a type, then go.
        </p>
      </div>
      <div className="start-card__actions">
        <label className="sr-only" htmlFor="activity-type">
          Activity type
        </label>
        <select
          id="activity-type"
          className="start-card__select"
          value={activityType}
          onChange={(event) => setActivityType(event.target.value)}
          disabled={starting}
        >
          {ACTIVITY_TYPES.map((type) => (
            <option key={type.value} value={type.value}>
              {type.label}
            </option>
          ))}
        </select>
        <button
          type="button"
          className="btn btn--cta"
          disabled={starting}
          onClick={() => onStart(activityType)}
        >
          {starting ? 'Starting…' : 'Start activity'}
        </button>
      </div>
    </section>
  );
}
