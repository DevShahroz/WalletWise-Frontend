export function toLocalDateKey(d: Date = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function currentYearMonth(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

/** Normalize API / form values to YYYY-MM-DD */
export function normalizeTransactionDate(value: string | Date | null | undefined): string | null {
  if (!value) return null;
  if (typeof value === 'string') {
    const s = value.trim();
    if (/^\d{4}-\d{2}-\d{2}/.test(s)) return s.slice(0, 10);
    const parsed = new Date(s);
    if (!Number.isNaN(parsed.getTime())) return toLocalDateKey(parsed);
    return null;
  }
  return toLocalDateKey(value);
}

/** Always show calendar date (e.g. 15 May 2025) */
export function formatTransactionDisplayDate(isoDate: string): string {
  return new Date(isoDate + 'T12:00:00').toLocaleDateString('en-PK', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });
}

export function formatTransactionGroupLabel(isoDate: string): string {
  const today = toLocalDateKey();
  const yesterday = toLocalDateKey(new Date(Date.now() - 86400000));
  const formatted = formatTransactionDisplayDate(isoDate);
  if (isoDate === today) return `Today · ${formatted}`;
  if (isoDate === yesterday) return `Yesterday · ${formatted}`;
  return formatted;
}

export function formatYearMonthLabel(ym: string): string {
  const [y, m] = ym.split('-').map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString('en-PK', { month: 'long', year: 'numeric' });
}

export function shiftYearMonth(ym: string, delta: number): string {
  const [y, m] = ym.split('-').map(Number);
  const d = new Date(y, m - 1 + delta, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

export function yearMonthFromDate(isoDate: string): string {
  return isoDate.slice(0, 7);
}
