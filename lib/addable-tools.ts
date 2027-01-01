/**
 * Free tools a learner can add to their menu from the catalogue (/exams#araclar). Added tools
 * appear in the student sidebar; a learner who has added none sees the default pair.
 */
export type ToolKey = "sozluk" | "kelime-motoru" | "ingilizce-pratik" | "kelime-oyunlari";
export type AddableTool = { key: ToolKey; name: string; nameEn: string; copy: string; copyEn: string; href: string; icon: "dictionary" | "cards" | "practice" | "games"; colour: string };

export const ADDABLE_TOOLS: AddableTool[] = [
  { key: "ingilizce-pratik", name: "İngilizce pratik", nameEn: "English practice", copy: "A1–C2 hikâye, okuma, dil bilgisi, kelime ve konuşma; her gün yeni içerik.", copyEn: "A1–C2 stories, reading, grammar, vocabulary and speaking; new every day.", href: "/ingilizce-pratik", icon: "practice", colour: "#2563eb" },
  { key: "kelime-motoru", name: "Kelime Motoru", nameEn: "Word Engine", copy: "Seviyene göre kelime setleri, çevrilen kartlar, alıştırmalar ve deyimler.", copyEn: "Word sets for your level, flip cards, exercises and idioms.", href: "/dashboard/kelime-motoru", icon: "cards", colour: "#7c3aed" },
  { key: "kelime-oyunlari", name: "Kelime oyunları", nameEn: "Word games", copy: "Kelime avı ve cümle kurma oyunlarıyla öğrendiğini pekiştir.", copyEn: "Lock in what you learn with word search and sentence-building games.", href: "/ingilizce-pratik/word-games", icon: "games", colour: "#db2777" },
  { key: "sozluk", name: "Sözlük", nameEn: "Dictionary", copy: "İngilizce–Türkçe sözlük: anlamlar, örnek cümleler ve telaffuz.", copyEn: "English–Turkish dictionary: meanings, example sentences and pronunciation.", href: "/sozluk", icon: "dictionary", colour: "#0d9488" },
];

/** What a learner who has never added a tool sees in their menu. */
export const DEFAULT_TOOLS: ToolKey[] = ["ingilizce-pratik", "kelime-motoru"];

export const isToolKey = (v: string): v is ToolKey => ADDABLE_TOOLS.some((t) => t.key === v);
export const findTool = (key: string) => ADDABLE_TOOLS.find((t) => t.key === key);
