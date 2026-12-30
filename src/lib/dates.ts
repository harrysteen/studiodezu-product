/** Local-date helpers. Dates are stored as "YYYY-MM-DD" strings, which sort correctly. */

export function ymd(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function parseYmd(s: string): Date {
  const [y, m, d] = String(s || "").split("-").map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

/** Today shifted by n days, as YYYY-MM-DD. */
export function offsetDays(n: number): string {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return ymd(d);
}

export function today(): string {
  return ymd(new Date());
}

export function daysBetween(from: string, to: string): number {
  return Math.round((parseYmd(to).getTime() - parseYmd(from).getTime()) / 864e5);
}

export const fmtShort = (s: string) =>
  parseYmd(s).toLocaleDateString("en-IN", { day: "numeric", month: "short" });

export const fmtWeekday = (s: string) =>
  parseYmd(s).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });

export const WEEKDAYS_SHORT = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

/** Monday-first month grid. Each cell is a date string, or null for padding. */
export function monthGrid(year: number, month: number): (string | null)[] {
  const lead = (new Date(year, month, 1).getDay() + 6) % 7;
  const dim = new Date(year, month + 1, 0).getDate();
  const total = Math.ceil((lead + dim) / 7) * 7;
  return Array.from({ length: total }, (_, i) => {
    const day = i - lead + 1;
    return day >= 1 && day <= dim ? ymd(new Date(year, month, day)) : null;
  });
}
