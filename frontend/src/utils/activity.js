export const ACTIVITY_TYPES = [
  { value: 'run', label: 'Run' },
  { value: 'walk', label: 'Walk' },
  { value: 'cycling', label: 'Ride' },
  { value: 'hiking', label: 'Hike' },
];

export function activityTypeLabel(type) {
  return ACTIVITY_TYPES.find((item) => item.value === type)?.label || 'Activity';
}

export function defaultActivityTitle(activityType) {
  const hour = new Date().getHours();
  const when =
    hour < 5 || hour >= 21
      ? 'Night'
      : hour < 12
        ? 'Morning'
        : hour < 17
          ? 'Afternoon'
          : 'Evening';
  return `${when} ${activityTypeLabel(activityType)}`;
}
