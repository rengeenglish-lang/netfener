import type { LexiconLevelCode } from "@/lib/vocabulary/levels";
import { A1_IDIOMS } from "./a1";
import { A2_IDIOMS } from "./a2";
import { B1_IDIOMS } from "./b1";
import { B2_IDIOMS } from "./b2";
import { C1_IDIOMS } from "./c1";
import type { IdiomEntry } from "./types";

export type { IdiomEntry };

/** Three original-example idioms or fixed expressions for every Kelime Motoru set, keyed by set number. */
export const KELIME_MOTORU_IDIOMS: Record<LexiconLevelCode, Record<number, IdiomEntry[]>> = {
  A1: A1_IDIOMS, A2: A2_IDIOMS, B1: B1_IDIOMS, B2: B2_IDIOMS, C1: C1_IDIOMS,
};
