import type { PracticeLevel } from "../content";
import type { ExtendedGrammarLesson } from "../learning-types";
import { b2MoreGrammar } from "./b2";

/** Netfener's added grammar lessons (twenty more for each of B2, C1 and C2). */
export const moreGrammarByLevel: Record<PracticeLevel, ExtendedGrammarLesson[]> = { A1: [], A2: [], B1: [], B2: b2MoreGrammar, C1: [], C2: [] };
