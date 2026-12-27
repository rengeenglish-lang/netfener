/**
 * Encouraging notes sent to students every two days after they finish tasks or practise on their
 * own (see server/services/encouragement.service.ts). Pure text helpers, so they are easy to test.
 */

export type PraiseCounts = {
  tasks: number;
  wordTests: number;
  perfectWordTests: number;
  topicLessons: number;
  tests: number;
  mocks: number;
  practiceDays: number;
  assignments: number;
  lessons: number;
  writing: number;
  speaking: number;
};

export const EMPTY_PRAISE_COUNTS: PraiseCounts = { tasks: 0, wordTests: 0, perfectWordTests: 0, topicLessons: 0, tests: 0, mocks: 0, practiceDays: 0, assignments: 0, lessons: 0, writing: 0, speaking: 0 };

/** Turkish and English opening lines; `{name}` is the student's first name. */
export const PRAISE_LINES: ReadonlyArray<readonly [string, string]> = [
  ["Mükemmel iş çıkardın {name}, böyle devam et!", "Excellent job, {name}. Keep it up!"],
  ["Harikasın {name}! Emeğinin karşılığını alıyorsun.", "You're amazing, {name}! Your hard work is paying off."],
  ["Tebrikler {name}! Her gün biraz daha ilerliyorsun.", "Congratulations, {name}! You're moving forward every day."],
  ["Çok iyi gidiyorsun {name}, bu disiplinle hedefine ulaşacaksın.", "You're doing really well, {name}. With this discipline you'll reach your goal."],
  ["Bravo {name}! Çalışkanlığın göz dolduruyor.", "Bravo, {name}! Your effort really shows."],
  ["Süpersin {name}! Düzenli çalışman fark yaratıyor.", "Super work, {name}! Studying regularly is making a difference."],
  ["Gurur verici bir performans {name}, aynen devam!", "A performance to be proud of, {name}. Keep going!"],
  ["Emeğine sağlık {name}! Küçük adımlar büyük başarılar getirir.", "Well done, {name}! Small steps bring big results."],
  ["Muhteşemsin {name}! İngilizcen her geçen gün güçleniyor.", "Fantastic, {name}! Your English gets stronger every day."],
  ["Helal olsun {name}! Bu tempoyla çok yol alacaksın.", "Hats off to you, {name}! At this pace you'll go far."],
  ["Ne güzel bir çaba {name}, seninle gurur duyuyoruz.", "What a great effort, {name}. We're proud of you."],
  ["İnanılmaz bir istikrar {name}! Böyle devam et.", "Incredible consistency, {name}! Keep it up."],
  ["Aferin {name}! Çalışmaların meyvesini veriyor.", "Well done, {name}! Your studying is bearing fruit."],
  ["Tebrikler {name}, bugün dünden daha iyisin.", "Congratulations, {name}. You're better today than yesterday."],
  ["Harika bir ilerleme {name}! Motivasyonunu hiç kaybetme.", "Great progress, {name}! Don't lose that motivation."],
  ["Çok başarılısın {name}! Hedefine her gün biraz daha yaklaşıyorsun.", "You're doing brilliantly, {name}! You're getting closer to your goal every day."],
  ["Kendinle gurur duyabilirsin {name}, harika çalıştın.", "You can be proud of yourself, {name}. You worked really hard."],
  ["Mükemmel {name}! Azmin örnek olacak cinsten.", "Excellent, {name}! Your determination sets an example."],
  ["Yolun açık olsun {name}! Bu çalışkanlıkla başarı kaçınılmaz.", "Keep going, {name}! With this much effort, success is inevitable."],
  ["Şahanesin {name}! Her görev seni hedefine biraz daha taşıyor.", "Brilliant, {name}! Every task carries you closer to your goal."],
];

/** Title lines, rotated with the opening lines. */
const TITLES: ReadonlyArray<readonly [string, string]> = [
  ["Harika iş, {name}! 🎉", "Great job, {name}! 🎉"],
  ["Tebrikler {name}! 🌟", "Congratulations, {name}! 🌟"],
  ["Böyle devam, {name}! 💪", "Keep it up, {name}! 💪"],
  ["Seninle gurur duyuyoruz, {name} 👏", "We're proud of you, {name} 👏"],
];

/** A small, stable hash so the same student and window always get the same line. */
export function praiseSeed(text: string) {
  let hash = 0;
  for (let i = 0; i < text.length; i++) hash = (hash * 31 + text.charCodeAt(i)) >>> 0;
  return hash;
}

export function firstNameOf(name: string | null | undefined) {
  const first = (name ?? "").trim().split(/\s+/)[0] ?? "";
  return first.length > 0 ? first : null;
}

export function totalPraiseItems(counts: PraiseCounts) {
  const { perfectWordTests: _perfect, ...rest } = counts;
  void _perfect;
  return Object.values(rest).reduce((sum, n) => sum + n, 0);
}

/** "4 kelime seti testi (2 tanesi tam puan), 2 plan görevi ve 1 gün İngilizce pratik" */
export function praiseSummary(counts: PraiseCounts, locale: "tr" | "en") {
  const tr = locale === "tr";
  const parts: string[] = [];
  const add = (n: number, trText: string, enOne: string, enMany: string) => {
    if (n > 0) parts.push(tr ? `${n} ${trText}` : `${n} ${n === 1 ? enOne : enMany}`);
  };
  add(counts.tasks, "çalışma planı görevi", "study-plan task", "study-plan tasks");
  if (counts.wordTests > 0) {
    const perfect = counts.perfectWordTests > 0 ? (tr ? ` (${counts.perfectWordTests} tanesi tam puan)` : ` (${counts.perfectWordTests} with full marks)`) : "";
    parts.push((tr ? `${counts.wordTests} kelime seti testi` : `${counts.wordTests} word-set ${counts.wordTests === 1 ? "test" : "tests"}`) + perfect);
  }
  add(counts.topicLessons, "konu anlatımı", "topic lesson", "topic lessons");
  add(counts.tests, "test", "test", "tests");
  add(counts.mocks, "deneme sınavı", "mock exam", "mock exams");
  add(counts.assignments, "ödev", "assignment", "assignments");
  add(counts.lessons, "ders videosu", "recorded lesson", "recorded lessons");
  add(counts.writing, "yazma çalışması", "writing task", "writing tasks");
  add(counts.speaking, "konuşma kaydı", "speaking recording", "speaking recordings");
  add(counts.practiceDays, "gün İngilizce pratik", "day of English practice", "days of English practice");
  if (parts.length <= 1) return parts.join("");
  const last = parts.pop();
  return `${parts.join(", ")} ${tr ? "ve" : "and"} ${last}`;
}

/** The notification for one student: an encouraging title and line, then what they did. */
export function buildPraise(input: { name: string | null | undefined; counts: PraiseCounts; seed: string }) {
  const first = firstNameOf(input.name);
  const hash = praiseSeed(input.seed);
  const line = PRAISE_LINES[hash % PRAISE_LINES.length];
  const title = TITLES[Math.floor(hash / PRAISE_LINES.length) % TITLES.length];
  // Without a name, "Bravo {name}!" becomes "Bravo!" and "Harika iş, {name}!" becomes "Harika iş!".
  const fill = (text: string) => (first ? text.replaceAll("{name}", first) : text.replace(/,?\s*\{name\}/g, ""));
  const summaryTr = praiseSummary(input.counts, "tr");
  const summaryEn = praiseSummary(input.counts, "en");
  return {
    title: fill(title[0]),
    body: `${fill(line[0])} Son 2 günde ${summaryTr} tamamladın.`,
    en: {
      title: fill(title[1]),
      body: `${fill(line[1])} In the last 2 days you completed ${summaryEn}.`,
    },
  };
}
