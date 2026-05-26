export type BudgetProgressLevel = 'none' | 'safe' | 'warn' | 'danger';

export function monthDateRangeFromIso(isoDate: string): { start: string; end: string } {
  const key = isoDate.slice(0, 7);
  const [y, m] = key.split('-').map(Number);
  const lastDay = new Date(y, m, 0).getDate();
  return {
    start: `${y}-${String(m).padStart(2, '0')}-01`,
    end: `${y}-${String(m).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`
  };
}

export function currentMonthDateRange(): { start: string; end: string } {
  return monthDateRangeFromIso(new Date().toISOString().slice(0, 10));
}

export function budgetProgressPercent(spent: number, limit: number): number {
  if (!limit || limit <= 0) return 0;
  return Math.min(100, Math.round((spent / limit) * 100));
}

export function budgetProgressLevel(spent: number, limit: number): BudgetProgressLevel {
  if (!limit || limit <= 0) return 'none';
  if (spent >= limit) return 'danger';
  if (spent >= limit * 0.8) return 'warn';
  return 'safe';
}

export function formatRsCompact(value: number): string {
  const n = Math.round(value);
  const s = Math.abs(n).toString();
  let formatted: string;
  if (s.length <= 3) {
    formatted = s;
  } else {
    const lastThree = s.slice(-3);
    const rest = s.slice(0, -3);
    formatted = `${rest.replace(/\B(?=(\d{2})+(?!\d))/g, ',')},${lastThree}`;
  }
  return `Rs ${n < 0 ? '-' : ''}${formatted}`;
}
