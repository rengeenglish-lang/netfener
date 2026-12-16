import type { PracticeLevel } from "../content";
import type { ExtendedVocabularyLesson } from "../learning-types";
import { a1VocabularyBank } from "./a1";
import { a2VocabularyBank } from "./a2";
import { b1VocabularyBank } from "./b1";
import { b2VocabularyBank } from "./b2";
import { c1VocabularyBank } from "./c1";
import { c2VocabularyBank } from "./c2";

/** The large vocabulary bank (12 words a topic) that takes learners past 4,000 words from A1 to C2. */
export const vocabularyBankByLevel: Record<PracticeLevel, ExtendedVocabularyLesson[]> = {
  A1: a1VocabularyBank, A2: a2VocabularyBank, B1: b1VocabularyBank,
  B2: b2VocabularyBank, C1: c1VocabularyBank, C2: c2VocabularyBank,
};
