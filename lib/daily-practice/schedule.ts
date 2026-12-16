const DAY_MS = 24 * 60 * 60 * 1000;
const HISTORY_DAYS = 30;

function parseDay(value: string): number | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const timestamp = Date.parse(`${value}T00:00:00.000Z`);
  if (!Number.isFinite(timestamp)) return null;
  return new Date(timestamp).toISOString().slice(0, 10) === value ? timestamp : null;
}

/** Daily selections change at midnight UTC, independently of server timezone. */
export function getTodayKey(now: Date = new Date()): string {
  return now.toISOString().slice(0, 10);
}

/** Select one lesson for a calendar day from a repeating curated collection. */
export function getLessonIndex(date: string, count: number): number {
  const timestamp = parseDay(date);
  if (timestamp === null) throw new RangeError("A valid YYYY-MM-DD date is required.");
  if (!Number.isInteger(count) || count < 1) throw new RangeError("A positive lesson count is required.");
  const day = Math.floor(timestamp / DAY_MS);
  return ((day % count) + count) % count;
}

/** Return newest-first calendar dates including the supplied day. */
export function getRecentDates(today: string, count = 7): string[] {
  const timestamp = parseDay(today);
  if (timestamp === null) throw new RangeError("A valid YYYY-MM-DD date is required.");
  if (!Number.isInteger(count) || count < 0) throw new RangeError("A non-negative day count is required.");
  return Array.from({ length: count }, (_, offset) => getTodayKey(new Date(timestamp - offset * DAY_MS)));
}

/** Only expose today and the preceding 29 days; malformed or future input falls back to today. */
export function resolvePracticeDate(requested: string | undefined, today: string): string {
  const todayTimestamp = parseDay(today);
  if (todayTimestamp === null) throw new RangeError("A valid current date is required.");
  if (typeof requested !== "string") return today;
  const requestedTimestamp = parseDay(requested);
  if (requestedTimestamp === null) return today;
  const age = (todayTimestamp - requestedTimestamp) / DAY_MS;
  return age >= 0 && age < HISTORY_DAYS ? requested : today;
}
