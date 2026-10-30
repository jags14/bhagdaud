import { apiFetch } from './client.js';

export function createActivity(token, { activityType, title }) {
  return apiFetch('/api/activities', {
    token,
    method: 'POST',
    body: { activityType, title },
  });
}

export function getMyActivities(token, { page = 1, limit = 10 } = {}) {
  return apiFetch(`/api/activities?page=${page}&limit=${limit}`, { token });
}

export function getActivityById(token, activityId) {
  return apiFetch(`/api/activities/${activityId}`, { token });
}

export function stopActivity(token, activityId) {
  return apiFetch(`/api/activities/${activityId}/stop`, {
    token,
    method: 'POST',
  });
}

export function addRoutePoint(token, activityId, { latitude, longitude }) {
  return apiFetch(`/api/routes/${activityId}`, {
    token,
    method: 'POST',
    body: { latitude, longitude },
  });
}
