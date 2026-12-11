import { intlLocale, t, type Locale } from "@/lib/i18n";
export type HomeStatsInput = { exams: number; topics: number; questions: number; words: number };
export type StatTile = { value: string; label: string };

/** Rounds down to a clean step so the page never claims more than exists ("1.250+" for 1.287). */
export function floorTo(n: number, step: number) {
  return Math.floor(n / step) * step;
}
function step(n: number) {
  return n >= 5000 ? 500 : n >= 1000 ? 250 : n >= 200 ? 100 : n >= 50 ? 10 : 5;
}
/** Only tiles backed by a real, non-trivial count are returned; a value that rounds to zero is dropped, never shown as 0. */
export function statTiles(s: HomeStatsInput, locale: Locale = "tr"): StatTile[] {
  const nf = new Intl.NumberFormat(intlLocale(locale));
  const tiles: StatTile[] = [];
  if (s.exams > 0) tiles.push({ value: String(s.exams), label: t(locale, "Sınav, tek platform", "exams, one platform") });
  for (const [count, label] of [
    [s.topics, t(locale, "konu anlatımı", "lessons")],
    [s.questions, t(locale, "pratik ve deneme sorusu", "practice and mock questions")],
    [s.words, t(locale, "kelime, A1–C1 setlerinde", "words in A1–C1 sets")],
  ] as const) {
    const v = floorTo(count, step(count));
    if (v > 0) tiles.push({ value: `${nf.format(v)}+`, label });
  }
  return tiles;
}
