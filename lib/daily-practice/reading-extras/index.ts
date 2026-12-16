import { a1A2ReadingExtras } from "./a1-a2";
import { b1B2ReadingExtras } from "./b1-b2";
import { c1C2ReadingExtras } from "./c1-c2";
import type { ReadingExtras } from "./helpers";

export type { ReadingExtras } from "./helpers";

/** Picture slides and discussion questions for every reading lesson, keyed by lesson id. */
export const readingExtras: Record<string, ReadingExtras> = { ...a1A2ReadingExtras, ...b1B2ReadingExtras, ...c1C2ReadingExtras };
