const EARTH_RADIUS_M = 6371000;

const MAX_SPEED_MPS = {
  walk: 4.5,
  hiking: 5.5,
  run: 12,
  cycling: 25,
};

const MAX_ACCURACY_M = 50;
const FIRST_POINT_ACCURACY_M = 80;
const MIN_DISTANCE_M = 4;
const MIN_INTERVAL_MS = 400;

export function haversineMeters(lat1, lng1, lat2, lng2) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_M * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function shouldAcceptPoint(previous, next, activityType = 'run') {
  if (!Number.isFinite(next.lat) || !Number.isFinite(next.lng)) {
    return { accept: false, reason: 'invalid' };
  }

  const accuracy = Number(next.accuracy);
  const accuracyLimit = previous ? MAX_ACCURACY_M : FIRST_POINT_ACCURACY_M;
  if (Number.isFinite(accuracy) && accuracy > accuracyLimit) {
    return { accept: false, reason: 'accuracy' };
  }

  if (!previous) {
    return { accept: true };
  }

  const dtMs = next.timestamp - previous.timestamp;
  if (dtMs < MIN_INTERVAL_MS) {
    return { accept: false, reason: 'too-fast' };
  }

  const distance = haversineMeters(previous.lat, previous.lng, next.lat, next.lng);
  if (distance < MIN_DISTANCE_M) {
    return { accept: false, reason: 'jitter' };
  }

  const dtSeconds = Math.max(dtMs / 1000, 0.001);
  const speed = distance / dtSeconds;
  const maxSpeed = MAX_SPEED_MPS[activityType] || MAX_SPEED_MPS.run;
  if (speed > maxSpeed) {
    return { accept: false, reason: 'jump' };
  }

  return { accept: true, distance };
}

export function pathDistanceMeters(points) {
  let total = 0;
  for (let i = 0; i < points.length - 1; i += 1) {
    total += haversineMeters(
      points[i].lat,
      points[i].lng,
      points[i + 1].lat,
      points[i + 1].lng
    );
  }
  return total;
}
