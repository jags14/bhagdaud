import { apiFetch } from './client.js';

export function getDashboardFeed(token) {
  return apiFetch('/api/dashboard/feed', { token });
}

export function getCurrentWeek(token) {
  return apiFetch('/api/dashboard/currentWeek', { token });
}
