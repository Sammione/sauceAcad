export function initials(name: string): string {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('');
}

export function firstName(name: string): string {
  return name.split(' ')[0] || name;
}

export function naira(kobo: number): string {
  return `₦${Math.round((kobo || 0) / 100).toLocaleString('en-NG')}`;
}

export function money(minor: number, currency: 'GBP' | 'CAD' | 'NGN' | string = 'GBP'): string {
  const symbol = currency === 'GBP' ? '£' : currency === 'CAD' ? 'CA$' : currency === 'NGN' ? '₦' : '';
  return `${symbol}${((minor || 0) / 100).toLocaleString('en-GB', { maximumFractionDigits: 0 })}`;
}

export function fmtDay(iso: string | Date, tz?: string): string {
  return new Date(iso).toLocaleDateString('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    timeZone: tz,
  });
}

export function fmtDate(iso: string | Date): string {
  return new Date(iso).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function fmtTime(iso: string | Date, tz?: string): string {
  return new Date(iso).toLocaleTimeString('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: tz,
  });
}

export function tzShort(tz: string): string {
  const map: Record<string, string> = {
    'Europe/London': 'London',
    'America/Toronto': 'Toronto',
    'Africa/Lagos': 'Lagos',
  };
  return map[tz] || tz.split('/').pop()?.replace('_', ' ') || tz;
}

export function relative(iso: string | Date): string {
  const diff = new Date(iso).getTime() - Date.now();
  const mins = Math.round(diff / 60000);
  const abs = Math.abs(mins);
  const fmt = (n: number, unit: string) => `${n} ${unit}${n === 1 ? '' : 's'}`;
  let out: string;
  if (abs < 60) out = fmt(abs, 'min');
  else if (abs < 60 * 24) out = fmt(Math.round(abs / 60), 'hour');
  else out = fmt(Math.round(abs / 1440), 'day');
  if (abs < 1) return 'now';
  return diff > 0 ? `in ${out}` : `${out} ago`;
}

export function greeting(): string {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 18) return 'Good afternoon';
  return 'Good evening';
}

export function humanise(s: string): string {
  return s.replace(/_/g, ' ').replace(/^\w/, (c) => c.toUpperCase());
}

export const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
export const WEEKDAYS_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export const EXAM_LABEL: Record<string, string> = {
  '11+': '11+',
  GCSE: 'GCSE',
  KS2_KS3: 'KS2 / KS3',
  CA_4_12: 'Canada 4–12',
  other: 'Other',
};
