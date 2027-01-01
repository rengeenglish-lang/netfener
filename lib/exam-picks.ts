import type { InterestCode } from "@/lib/exam-interests";

/**
 * The exam cards behind "Sınavlar": "Ekle" makes the exam the learner's own (Sınavlarım) and opens its
 * dashboard. Without an Gold a learner follows one exam, ESOL included; adding another offers
 * to swap. ESOL is added level by level on /esol.
 */
export type ExamCard = { key: InterestCode | "ESOL"; name: string; colour: string; soft: string; copy: string; nameEn: string; copyEn: string };

export const EXAM_CARDS: ExamCard[] = [
  { key: "IELTS", name: "IELTS", colour: "#0f9b8e", soft: "#e2f7f5", copy: "Reading, Listening, Writing ve Speaking; Academic ve General.", nameEn: "IELTS", copyEn: "Reading, Listening, Writing and Speaking; Academic and General." },
  { key: "TOEFL", name: "TOEFL", colour: "#3b6fed", soft: "#e8eefe", copy: "Güncel iBT formatının tüm bölümleri.", nameEn: "TOEFL", copyEn: "Every section of the current iBT format." },
  { key: "PTE", name: "PTE Academic", colour: "#c2367a", soft: "#fbe7f1", copy: "Speaking & Writing, Reading ve Listening; bilgisayarda puanlanan format.", nameEn: "PTE Academic", copyEn: "Speaking & Writing, Reading and Listening; the computer-scored format." },
  { key: "YDS", name: "YDS", colour: "#f5590b", soft: "#feece1", copy: "Kelime, dil bilgisi, çeviri ve paragraf.", nameEn: "YDS", copyEn: "Vocabulary, grammar, translation and reading." },
  { key: "YOKDIL_SOSYAL", name: "YÖKDİL Sosyal Bilimler", colour: "#e94a8c", soft: "#fce8f0", copy: "Sosyal bilimler metinleriyle okuma, cloze ve çeviri.", nameEn: "YÖKDİL Social Sciences", copyEn: "Reading, cloze and translation with social science texts." },
  { key: "YOKDIL_SAGLIK", name: "YÖKDİL Sağlık Bilimleri", colour: "#22a55e", soft: "#e4f7ec", copy: "Tıp ve sağlık metinleriyle okuma, cloze ve çeviri.", nameEn: "YÖKDİL Health Sciences", copyEn: "Reading, cloze and translation with medical and health texts." },
  { key: "YOKDIL_FEN", name: "YÖKDİL Fen Bilimleri", colour: "#5b4fe0", soft: "#eceafd", copy: "Fen ve mühendislik metinleriyle okuma, cloze ve çeviri.", nameEn: "YÖKDİL Natural Sciences", copyEn: "Reading, cloze and translation with science and engineering texts." },
  { key: "ESOL", name: "ESOL (Cambridge English)", colour: "#b45309", soft: "#fef3c7", copy: "Starters, Movers, Flyers, A2 Key ve B1 Preliminary.", nameEn: "ESOL (Cambridge English)", copyEn: "Starters, Movers, Flyers, A2 Key and B1 Preliminary." },
];

export const examCardName = (key: string, locale: "tr" | "en" = "tr") => {
  const card = EXAM_CARDS.find((c) => c.key === key);
  return card ? (locale === "en" ? card.nameEn : card.name) : key;
};

export type ExamAddDecision = { kind: "add" } | { kind: "already" } | { kind: "one-exam"; current: string };

/** `current` holds the learner's exams as card keys (interest codes, plus "ESOL" when a level is added). */
export function decideExamAdd(current: string[], target: string, family: boolean): ExamAddDecision {
  if (current.includes(target)) return { kind: "already" };
  if (family || current.length === 0) return { kind: "add" };
  return { kind: "one-exam", current: current[0] };
}
