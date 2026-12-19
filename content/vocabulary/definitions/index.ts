import type { LexiconLevelCode } from "@/lib/vocabulary/levels";
import { A1_DEFINITIONS } from "./a1";
import { A2_DEFINITIONS } from "./a2";
import { B1_DEFINITIONS } from "./b1";
import { B2_DEFINITIONS } from "./b2";
import { C1_DEFINITIONS } from "./c1";
import type { DefinitionSet } from "./types";

export type { DefinitionSet };

/**
 * English learner definitions for every Kelime Motoru word, keyed by level and set number, so
 * English practice never depends on the Turkish meanings. Original Netfener content.
 */
export const KELIME_MOTORU_DEFINITIONS: Record<LexiconLevelCode, Record<number, DefinitionSet>> = {
  A1: A1_DEFINITIONS, A2: A2_DEFINITIONS, B1: B1_DEFINITIONS, B2: B2_DEFINITIONS, C1: C1_DEFINITIONS,
};
