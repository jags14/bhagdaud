import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import {
  addRoutePoint,
  getActivityById,
  stopActivity,
} from '../api/activityApi.js';
import RouteMap from '../components/RouteMap.jsx';
import { activityTypeLabel } from '../utils/activity.js';
import {
  formatDistance,
  formatDuration,
  formatPace,
  paceFromDistanceAndTime,
} from '../utils/format.js';
import { pathDistanceMeters, shouldAcceptPoint } from '../utils/geo.js';

function toPoint(routePoint) {
  return {
    lat: Number(routePoint.latitude ?? routePoint.lat),
    lng: Number(routePoint.longitude ?? routePoint.lng),
    timestamp: routePoint.recorded_at
      ? new Date(routePoint.recorded_at).getTime()
      : Date.now(),
  };
}

export default function ActivityRecorder() {
  const { activityId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { token } = useAuth();
  const seededActivity = location.state?.activity;

  const [activity, setActivity] = useState(seededActivity || null);
  const [points, setPoints] = useState([]);
  const [elapsed, setElapsed] = useState(0);
  const [gpsStatus, setGpsStatus] = useState('Waiting for GPS…');
  const [stopping, setStopping] = useState(false);
  const [error, setError] = useState('');
  const [completed, setCompleted] = useState(null);
  const [usingDemo, setUsingDemo] = useState(false);

  const pointsRef = useRef([]);
  const watchIdRef = useRef(null);
  const demoTimerRef = useRef(null);
  const queueRef = useRef([]);
  const flushingRef = useRef(false);
  const startedAtRef = useRef(seededActivity?.started_at || null);
  const activityTypeRef = useRef(seededActivity?.activity_type || 'run');

  const setRoutePoints = useCallback((next) => {
    pointsRef.current = next;
    setPoints(next);
  }, []);

  const flushQueue = useCallback(async () => {
    if (flushingRef.current) {
      return;
    }
    flushingRef.current = true;
    while (queueRef.current.length > 0) {
      const point = queueRef.current[0];
      try {
        await addRoutePoint(token, activityId, {
          latitude: point.lat,
          longitude: point.lng,
        });
        queueRef.current.shift();
      } catch {
        await new Promise((resolve) => setTimeout(resolve, 1200));
        break;
      }
    }
    flushingRef.current = false;
  }, [activityId, token]);

  const acceptPoint = useCallback(
    (candidate) => {
      const previous = pointsRef.current[pointsRef.current.length - 1];
      const verdict = shouldAcceptPoint(
        previous,
        candidate,
        activityTypeRef.current
      );
      if (!verdict.accept) {
        return;
      }
      const next = [...pointsRef.current, candidate];
      setRoutePoints(next);
      queueRef.current.push(candidate);
      flushQueue();
    },
    [flushQueue, setRoutePoints]
  );

  const stopTracking = useCallback(() => {
    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    if (demoTimerRef.current) {
      clearInterval(demoTimerRef.current);
      demoTimerRef.current = null;
    }
  }, []);

  const startWatch = useCallback(() => {
    if (!navigator.geolocation) {
      setGpsStatus('Geolocation is not supported in this browser.');
      return;
    }

    setGpsStatus('Locking onto GPS…');
    watchIdRef.current = navigator.geolocation.watchPosition(
      (position) => {
        setGpsStatus('GPS live');
        acceptPoint({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
          timestamp: position.timestamp || Date.now(),
          accuracy: position.coords.accuracy,
        });
      },
      (geoError) => {
        if (geoError.code === geoError.PERMISSION_DENIED) {
          setGpsStatus('Location permission denied.');
        } else {
          setGpsStatus('Waiting for a GPS fix…');
        }
      },
      {
        enableHighAccuracy: true,
        maximumAge: 1000,
        timeout: 15000,
      }
    );
  }, [acceptPoint]);

  const startDemoGps = useCallback(() => {
    stopTracking();
    setUsingDemo(true);
    setGpsStatus('Demo GPS running');
    const origin = pointsRef.current[pointsRef.current.length - 1] || {
      lat: 28.6139,
      lng: 77.209,
    };
    let lat = origin.lat;
    let lng = origin.lng;
    demoTimerRef.current = setInterval(() => {
      lat += 0.00009 + Math.random() * 0.00002;
      lng += 0.00007 + Math.random() * 0.000015;
      acceptPoint({
        lat,
        lng,
        timestamp: Date.now(),
        accuracy: 6,
      });
    }, 1000);
  }, [acceptPoint, stopTracking]);

  useEffect(() => {
    let cancelled = false;

    async function bootstrap() {
      try {
        const result = await getActivityById(token, activityId);
        if (cancelled) {
          return;
        }
        const loaded = result.data.activity;
        if (loaded.status === 'COMPLETED') {
          setCompleted(loaded);
          setRoutePoints((result.data.route_points || []).map(toPoint));
          return;
        }
        setActivity(loaded);
        startedAtRef.current = loaded.started_at;
        activityTypeRef.current = loaded.activity_type;
        const existing = (result.data.route_points || []).map(toPoint);
        if (existing.length) {
          setRoutePoints(existing);
        }
        startWatch();
      } catch (err) {
        if (cancelled) {
          return;
        }
        if (seededActivity) {
          setActivity(seededActivity);
          startedAtRef.current = seededActivity.started_at;
          activityTypeRef.current = seededActivity.activity_type;
          startWatch();
        } else {
          setError(err.message);
        }
      }
    }

    bootstrap();

    return () => {
      cancelled = true;
      stopTracking();
    };
  }, [activityId, setRoutePoints, startWatch, stopTracking, token]);

  useEffect(() => {
    const timer = setInterval(() => {
      if (!startedAtRef.current || completed) {
        return;
      }
      const started = new Date(startedAtRef.current).getTime();
      setElapsed(Math.max(0, Math.round((Date.now() - started) / 1000)));
    }, 250);
    return () => clearInterval(timer);
  }, [completed]);

  const liveDistance = pathDistanceMeters(points);
  const livePace = paceFromDistanceAndTime(liveDistance, elapsed);

  async function handleStop() {
    if (pointsRef.current.length < 2) {
      setError('Need at least two GPS points before stopping.');
      return;
    }

    setStopping(true);
    setError('');
    stopTracking();

    const deadline = Date.now() + 8000;
    while (queueRef.current.length > 0 && Date.now() < deadline) {
      await flushQueue();
      if (queueRef.current.length > 0) {
        await new Promise((resolve) => setTimeout(resolve, 400));
      }
    }

    try {
      const result = await stopActivity(token, activityId);
      setCompleted(result.data);
    } catch (err) {
      setError(err.message);
      startWatch();
    } finally {
      setStopping(false);
    }
  }

  const activityType = activity?.activity_type || activityTypeRef.current;
  const title = completed?.title || activity?.title || 'Activity';

  if (completed) {
    return (
      <div className="recorder-page">
        <header className="recorder-header">
          <Link to="/" className="recorder-back">
            ← Dashboard
          </Link>
          <span>Activity complete</span>
        </header>
        <main className="recorder-main recorder-main--done">
          <section className="dash-card completed-card">
            <p className="dash-card__eyebrow">{activityTypeLabel(completed.activity_type)}</p>
            <h1>{title}</h1>
            <div className="week-card__stats">
              <div>
                <span className="week-card__label">Distance</span>
                <strong>{formatDistance(completed.distance_meters)}</strong>
              </div>
              <div>
                <span className="week-card__label">Time</span>
                <strong>{formatDuration(completed.duration_seconds)}</strong>
              </div>
              <div>
                <span className="week-card__label">Pace</span>
                <strong>{formatPace(completed.average_pace)} /km</strong>
              </div>
            </div>
          </section>
          <RouteMap points={points} follow={false} className="recorder-map" />
          <button type="button" className="btn btn--cta" onClick={() => navigate('/')}>
            Back to dashboard
          </button>
        </main>
      </div>
    );
  }

  return (
    <div className="recorder-page">
      <header className="recorder-header">
        <Link to="/" className="recorder-back">
          ← Dashboard
        </Link>
        <span>{activityTypeLabel(activityType)}</span>
      </header>

      <main className="recorder-main">
        {error && (
          <div className="auth-alert auth-alert--error" role="alert">
            {error}
          </div>
        )}

        <section className="live-stats">
          <p className="live-stats__title">{title}</p>
          <p className="live-stats__distance">{formatDistance(liveDistance)}</p>
          <div className="live-stats__row">
            <div>
              <span>Time</span>
              <strong>{formatDuration(elapsed)}</strong>
            </div>
            <div>
              <span>Pace</span>
              <strong>{formatPace(livePace)} /km</strong>
            </div>
            <div>
              <span>Points</span>
              <strong>{points.length}</strong>
            </div>
          </div>
          <p className="live-stats__gps">{gpsStatus}</p>
        </section>

        <RouteMap points={points} follow className="recorder-map" />

        <div className="recorder-actions">
          {!usingDemo && (
            <button type="button" className="btn btn--ghost" onClick={startDemoGps}>
              No GPS? Simulate a run
            </button>
          )}
          <button
            type="button"
            className="btn btn--stop"
            onClick={handleStop}
            disabled={stopping}
          >
            {stopping ? 'Saving…' : 'Stop'}
          </button>
        </div>
      </main>
    </div>
  );
}
