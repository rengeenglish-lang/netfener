import type { CambridgeLevel, CambridgeTest } from "./types";

/** Catalog metadata only: safe to import in client controls without test questions. */
/** Planned tests per level; slots not yet released are shown as coming soon. */
export const CAMBRIDGE_SLOTS: Record<CambridgeLevel, number> = { starters: 25, movers: 25, flyers: 25, key: 100, preliminary: 100 };

/** Young learners' tests can ship Reading & Writing first while their Listening is still being recorded. */
export const listeningPending = (t: CambridgeTest) => ["starters", "movers", "flyers"].includes(t.level) && !t.papers.some((p) => p.id === "listening");

export const LEVELS: { id: CambridgeLevel; name: string; cefr: string; age: string; colour: string; e: string; blurb: string }[] = [
  { id: "starters", name: "Pre A1 Starters", cefr: "Pre A1", age: "7–8 yaş", colour: "#f59e0b", e: "🐣", blurb: "İlk sınav: resimlerle evet–hayır, harf harf kelime yazma ve kısa cevaplar." },
  { id: "movers", name: "A1 Movers", cefr: "A1", age: "8–11 yaş", colour: "#10b981", e: "🚲", blurb: "Tanımdan kelime bulma, diyalog, hikâye boşlukları ve resim hakkında cümle yazma." },
  { id: "flyers", name: "A2 Flyers", cefr: "A2", age: "9–12 yaş", colour: "#3b82f6", e: "🪁", blurb: "Daha uzun hikâyeler, bilgi metinleri ve üç resimden kısa bir hikâye yazma." },
  { id: "key", name: "A2 Key (KET)", cefr: "A2", age: "11 yaş ve üzeri", colour: "#8b5cf6", e: "🔑", blurb: "Kısa notlar, eşleştirme, uzun metin, iki çeşit boşluk doldurma, e-posta ve resimli hikâye." },
  { id: "preliminary", name: "B1 Preliminary (PET)", cefr: "B1", age: "12 yaş ve üzeri", colour: "#ef4444", e: "🎓", blurb: "Altı bölümlük Reading ve iki görevli Writing: e-posta ile makale ya da hikâye." },
];

/** English age range and description for each level, for the site in English. */
export const LEVEL_EN: Record<CambridgeLevel, { age: string; blurb: string }> = {
  starters: { age: "ages 7–8", blurb: "The first exam: yes–no with pictures, spelling words letter by letter and short answers." },
  movers: { age: "ages 8–11", blurb: "Finding words from definitions, dialogues, story gaps and writing sentences about a picture." },
  flyers: { age: "ages 9–12", blurb: "Longer stories, information texts and writing a short story from three pictures." },
  key: { age: "ages 11 and up", blurb: "Short notices, matching, a long text, two kinds of gap fill, an email and a picture story." },
  preliminary: { age: "ages 12 and up", blurb: "Six-part Reading and two-task Writing: an email plus an article or a story." },
};

export const levelMeta = (id: CambridgeLevel) => LEVELS.find((l) => l.id === id)!;

export const cambridgeTestHref = (id: string, paper?: string) => (paper ? `/cambridge/testler/${id}?paper=${paper}` : `/cambridge/testler/${id}`);
