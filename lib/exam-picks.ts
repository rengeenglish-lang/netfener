import type { InterestCode } from "@/lib/exam-interests";

/**
 * The exam cards behind "Sınavlar": "Ekle" makes the exam the learner's own (Sınavlarım) and opens its
 * dashboard. Without an Family / Friends a learner follows one exam, ESOL included; adding another offers
 * to swap. ESOL is added level by level on /esol.
 */
export type ExamCard = { key: InterestCode | "ESOL"; name: string; colour: string; soft: string; copy: string };

export const EXAM_CARDS: ExamCard[] = [
  { key: "IELTS", name: "IELTS", colour: "#0f9b8e", soft: "#e2f7f5", copy: "Reading, Listening, Writing ve Speaking; Academic ve General." },
  { key: "TOEFL", name: "TOEFL", colour: "#3b6fed", soft: "#e8eefe", copy: "Güncel iBT formatının tüm bölümleri." },
  { key: "YDS", name: "YDS", colour: "#f5590b", soft: "#feece1", copy: "Kelime, dil bilgisi, çeviri ve paragraf." },
  { key: "YOKDIL_SOSYAL", name: "YÖKDİL Sosyal Bilimler", colour: "#e94a8c", soft: "#fce8f0", copy: "Sosyal bilimler metinleriyle okuma, cloze ve çeviri." },
  { key: "YOKDIL_SAGLIK", name: "YÖKDİL Sağlık Bilimleri", colour: "#22a55e", soft: "#e4f7ec", copy: "Tıp ve sağlık metinleriyle okuma, cloze ve çeviri." },
  { key: "YOKDIL_FEN", name: "YÖKDİL Fen Bilimleri", colour: "#5b4fe0", soft: "#eceafd", copy: "Fen ve mühendislik metinleriyle okuma, cloze ve çeviri." },
  { key: "ESOL", name: "ESOL (Cambridge English)", colour: "#d97706", soft: "#fef3c7", copy: "Starters, Movers, Flyers, A2 Key ve B1 Preliminary." },
];

export const examCardName = (key: string) => EXAM_CARDS.find((c) => c.key === key)?.name ?? key;

export type ExamAddDecision = { kind: "add" } | { kind: "already" } | { kind: "one-exam"; current: string };

/** `current` holds the learner's exams as card keys (interest codes, plus "ESOL" when a level is added). */
export function decideExamAdd(current: string[], target: string, family: boolean): ExamAddDecision {
  if (current.includes(target)) return { kind: "already" };
  if (family || current.length === 0) return { kind: "add" };
  return { kind: "one-exam", current: current[0] };
}
