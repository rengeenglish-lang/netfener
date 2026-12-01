export const STUDY_CATEGORIES = { MATERIAL: "Konu / materyal", VOCABULARY: "Kelime", LESSON: "Ders", PRACTICE: "Pratik / sınav" } as const;
export type StudyCategory = keyof typeof STUDY_CATEGORIES;
export const IDLE_MS = 120_000;
export function studyCategory(path: string): StudyCategory | null {
  if (/^\/kaynaklar\/e-kitaplar\/oku\/[^/]+\/?$/.test(path)) return "MATERIAL";
  if (/^\/dashboard\/kelime-motoru\/[^/]+\/[^/]+/.test(path) || path === "/dashboard/kocluk/kelime") return "VOCABULARY";
  if (/^\/dashboard\/courses\/[^/]+/.test(path) || /^\/demo\/[^/]+/.test(path)) return "LESSON";
  if (/^\/(cambridge|ielts|toefl)\/testler\/.+/.test(path) || /^\/dashboard\/(practice|mock-exam|speaking-practice|yazma-geri-bildirim)(\/|$)/.test(path) || /^\/dashboard\/yds-denemeleri\/oturum\//.test(path)) return "PRACTICE";
  return null;
}
export function validStudyPath(path: string, category: StudyCategory) {
  return studyCategory(path) === category || (category === "MATERIAL" && ["/dashboard/konu-anlatimi", "/konu-anlatim"].includes(path));
}
export function studyDay(date: Date) { return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Istanbul", year: "numeric", month: "2-digit", day: "2-digit" }).format(date); }
export function retentionStart(now = new Date()) {
  const date = new Date(`${studyDay(now)}T00:00:00Z`);
  const month = date.getUTCMonth();
  date.setUTCFullYear(date.getUTCFullYear() - 2);
  if (date.getUTCMonth() !== month) date.setUTCDate(0);
  return date;
}
/** Credit only a recent, non-overlapping interval. Replays and parallel tabs cannot add twice. */
export function creditedInterval(start: number, end: number, seconds: number, lastEnd: number | null, now: number) {
  if (![start, end, seconds].every(Number.isFinite) || seconds < 0 || seconds > 35 || end < start || end > now + 5000 || end < now - 60_000) return null;
  const until = Math.floor(Math.min(end, now) / 1000) * 1000;
  const from = Math.max(start, until - Math.floor(seconds) * 1000, now - 35_000, lastEnd ?? 0);
  const credit = Math.max(0, Math.floor((until - from) / 1000));
  return { start: until - credit * 1000, end: until, seconds: credit };
}
export function splitStudyDays(start: number, end: number) {
  const rows: { day: Date; seconds: number }[] = [];
  while (start < end) {
    const key = studyDay(new Date(start));
    const midnight = new Date(`${key}T00:00:00+03:00`).getTime() + 86_400_000;
    const until = Math.min(end, midnight);
    const seconds = Math.floor((until - start) / 1000);
    if (seconds) rows.push({ day: new Date(`${key}T00:00:00Z`), seconds });
    start = until;
  }
  return rows;
}
export function formatStudyTime(seconds: number) {
  const value = Math.max(0, Math.floor(seconds));
  return `${Math.floor(value / 3600)} sa ${Math.floor(value % 3600 / 60)} dk ${value % 60} sn`;
}
