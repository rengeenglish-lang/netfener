/** Picture data for grammar lessons. Drawn by components/daily-practice/GrammarVisual.tsx. */

export type Mark =
  | { kind: "point"; at: number; label: string; tone?: "nova" | "spark"; hollow?: boolean }
  | { kind: "span"; from: number; to: number; label: string }
  | { kind: "repeat"; from: number; to: number; label: string }
  | { kind: "arrow"; from: number; to: number; label: string };

/** Sentence-block roles: subject, auxiliary/helper, main verb, other words, negative, question word, moved word. */
export type BlockRole = "s" | "a" | "v" | "o" | "n" | "w" | "m";
export type Block = { role: BlockRole; text: string };
export type Card = { icon: string; title: string; note?: string; chip?: string };
export type Branch = { tone: "real" | "unreal" | "fact"; condition: string; result: string; label?: string };
export type Link = { left: string; joiner: string; right: string; kind: "reason" | "result" | "contrast" | "addition" | "condition" | "time" | "purpose" };

export type Visual =
  | { type: "timeline"; now: number; marks: Mark[]; caption: string; alt: string }
  | { type: "bars"; bars: { label: string; value: number; highlight?: boolean }[]; caption: string; alt: string }
  | { type: "scale"; stops: { at: number; label: string; note: string }[]; caption: string; alt: string }
  | { type: "count"; caption: string; alt: string }
  | { type: "gauge"; caption: string; alt: string }
  | { type: "signs"; signs: { kind: "must" | "mustnt" | "optional" | "advice"; label: string; note: string }[]; caption: string; alt: string }
  | { type: "route"; caption: string; alt: string }
  | { type: "owners"; caption: string; alt: string }
  | { type: "cards"; cards: Card[]; caption: string; alt: string }
  | { type: "builder"; rows: { label: string; blocks: Block[] }[]; caption: string; alt: string }
  | { type: "branches"; branches: Branch[]; caption: string; alt: string }
  | { type: "links"; links: Link[]; caption: string; alt: string }
  | { type: "place"; caption: string; alt: string }
  | { type: "calendar"; caption: string; alt: string };
