/**
 * Small formatting helpers shared across the app.
 */

/** "14:30" -> "02:30 PM" */
export function formatTime12h(time24?: string): string {
  if (!time24 || !time24.includes(':')) return time24 || '';

  const [hourText, minutes] = time24.split(':');
  const hour = Number(hourText);
  const suffix = hour >= 12 ? 'PM' : 'AM';
  const hour12 = hour % 12 === 0 ? 12 : hour % 12;

  return `${String(hour12).padStart(2, '0')}:${minutes} ${suffix}`;
}

/** ("14:30", "15:00") -> "02:30 PM – 03:00 PM" */
export function formatTimeRange(start?: string, end?: string): string {
  return `${formatTime12h(start)} – ${formatTime12h(end)}`;
}

/** "Ataur Rahman" -> "AR" */
export function getInitials(name: string): string {
  return name
    .split(' ')
    .filter(Boolean)
    .map((word) => word[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

/** Turns an unknown error into a message we can show the user. */
export function getErrorMessage(error: unknown, fallback = 'Something went wrong'): string {
  return error instanceof Error ? error.message : fallback;
}

/** ISO date -> "just now", "5m ago", "3h ago", "2d ago", or a short date for older items. */
export function timeAgo(iso: string): string {
  const seconds = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (seconds < 60) return 'just now';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(iso).toLocaleDateString();
}
