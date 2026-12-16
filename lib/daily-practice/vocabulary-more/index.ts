import type { PracticeLevel } from "../content";
import type { ExtendedVocabularyLesson } from "../learning-types";
import { a1MoreVocabulary, a2MoreVocabulary } from "./a1-a2";
import { b1MoreVocabulary, b2MoreVocabulary } from "./b1-b2";
import { c1MoreVocabulary, c2MoreVocabulary } from "./c1-c2";

/** Ten further original topics per level (8 words each), broadening everyday and academic coverage. */
export const moreVocabularyByLevel: Record<PracticeLevel, ExtendedVocabularyLesson[]> = {
  A1: a1MoreVocabulary, A2: a2MoreVocabulary, B1: b1MoreVocabulary,
  B2: b2MoreVocabulary, C1: c1MoreVocabulary, C2: c2MoreVocabulary,
};
