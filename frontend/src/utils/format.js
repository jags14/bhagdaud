export function formatDistance(meters) {
  const value = Number(meters) || 0;
  if (value < 100) {
    return `${Math.round(value)} m`;
  }
  const km = value / 1000;
  return `${km.toFixed(km >= 10 ? 1 : 2)} km`;
}

export function formatDuration(seconds) {
  const total = Math.max(0, Math.round(Number(seconds) || 0));
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const secs = total % 60;
  if (hours > 0) {
    return `${hours}:${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${minutes}:${String(secs).padStart(2, '0')}`;
}

export function formatPace(minutesPerKm) {
  const pace = Number(minutesPerKm);
  if (!Number.isFinite(pace) || pace <= 0 || pace > 99) {
    return '--';
  }
  const minutes = Math.floor(pace);
  let seconds = Math.round((pace - minutes) * 60);
  if (seconds === 60) {
    return `${minutes + 1}:00`;
  }
  return `${minutes}:${String(seconds).padStart(2, '0')}`;
}

export function paceFromDistanceAndTime(meters, seconds) {
  const distanceKm = (Number(meters) || 0) / 1000;
  const durationMinutes = (Number(seconds) || 0) / 60;
  if (distanceKm < 0.01 || durationMinutes <= 0) {
    return 0;
  }
  return durationMinutes / distanceKm;
}
