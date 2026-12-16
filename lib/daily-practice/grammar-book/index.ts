import type { PracticeLevel } from "../content";
import type { ExtendedGrammarLesson } from "../learning-types";
import { a1BookGrammar } from "./a1";
import { a2BookGrammarVerbs } from "./a2";
import { a2BookGrammarNouns } from "./a2-nouns";
import { b1BookGrammarVerbs } from "./b1";
import { b1BookGrammarMore } from "./b1-more";
import { a2BookGrammarExtras, b1BookGrammarExtras } from "./extras";
import { b2BookGrammar, c1BookGrammar, c2BookGrammar } from "./upper";

/**
 * Chart-style grammar lessons that complete the core grammar syllabus (present, past and future time,
 * perfect tenses, questions, nouns and pronouns, modals, connecting ideas, comparisons, the passive,
 * articles, adjective and noun clauses, gerunds and infinitives, phrasal verbs and preposition
 * combinations). All wording and exercises are original.
 */
export const bookGrammarByLevel: Record<PracticeLevel, ExtendedGrammarLesson[]> = {
  A1: a1BookGrammar,
  A2: [...a2BookGrammarVerbs, ...a2BookGrammarNouns, ...a2BookGrammarExtras],
  B1: [...b1BookGrammarVerbs, ...b1BookGrammarMore, ...b1BookGrammarExtras],
  B2: b2BookGrammar, C1: c1BookGrammar, C2: c2BookGrammar,
};
