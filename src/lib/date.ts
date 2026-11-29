export function todayISO(): string {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function toDateKey(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function fromDateKey(key: string): Date {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y ?? 1970, (m ?? 1) - 1, d ?? 1);
}

export function addDays(key: string, days: number): string {
  const d = fromDateKey(key);
  d.setDate(d.getDate() + days);
  return toDateKey(d);
}

export function startOfWeek(key: string): string {
  const d = fromDateKey(key);
  const day = d.getDay();
  return addDays(key, -(day === 0 ? 6 : day - 1));
}

export function formatLongDate(key: string): string {
  return fromDateKey(key).toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' });
}

export function formatMonth(key: string): string {
  return fromDateKey(key).toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
}

export function formatTime(value: string | null): string {
  if (!value) return '';
  const [hRaw, m] = value.split(':');
  const h = Number(hRaw ?? 0);
  const suffix = h >= 12 ? 'PM' : 'AM';
  const hour = h % 12 === 0 ? 12 : h % 12;
  return `${hour}:${m ?? '00'} ${suffix}`;
}

export function clock12(date = new Date()): string {
  return date.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
}

export function greeting(date = new Date()): string {
  const h = date.getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

export function minutesToLabel(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = Math.round(minutes % 60);
  if (h === 0) return `${m}m`;
  return m === 0 ? `${h}h` : `${h}h ${m}m`;
}

export function secondsToClock(total: number): string {
  const s = Math.max(0, Math.floor(total));
  return `${pad(Math.floor(s / 60))}:${pad(s % 60)}`;
}

export function isOverdue(dueDate: string | null): boolean {
  return !!dueDate && dueDate < todayISO();
}

function pad(n: number): string {
  return String(n).padStart(2, '0');
}
