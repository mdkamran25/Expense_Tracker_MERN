// All month arithmetic is done in UTC to avoid the timezone drift that a
// local Date + toISOString() combination is prone to (rolls the month back
// by one in UTC+ zones).

export function currentMonth(): string {
  const now = new Date();
  return `${now.getUTCFullYear()}-${String(now.getUTCMonth() + 1).padStart(2, "0")}`;
}

export function daysInMonth(month: string): number {
  const [year, monthNum] = month.split("-").map(Number);
  return new Date(Date.UTC(year, monthNum, 0)).getUTCDate();
}

export function previousMonth(month: string): string {
  const [year, monthNum] = month.split("-").map(Number);
  const prevYear = monthNum === 1 ? year - 1 : year;
  const prevMonthNum = monthNum === 1 ? 12 : monthNum - 1;
  return `${prevYear}-${String(prevMonthNum).padStart(2, "0")}`;
}

/** [start, end) UTC bounds for a "YYYY-MM" month, for $gte/$lt date queries. */
export function monthRange(month: string): { start: Date; end: Date } {
  const [year, monthNum] = month.split("-").map(Number);
  const start = new Date(Date.UTC(year, monthNum - 1, 1));
  const end = new Date(Date.UTC(year, monthNum, 1));
  return { start, end };
}
