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
