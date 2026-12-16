import type { PracticeQuestion } from "../../content";
import { a1MoreQuestions } from "./a1";
import { a2MoreQuestions } from "./a2";
import { b1MoreQuestions } from "./b1";
import { b2MoreQuestions } from "./b2";
import { c1MoreQuestions } from "./c1";
import { c2MoreQuestions } from "./c2";

/** Five extra questions per grammar lesson id, bringing every grammar quiz to ten. */
export const moreGrammarQuestions: Record<string, PracticeQuestion[]> = {
  ...a1MoreQuestions, ...a2MoreQuestions, ...b1MoreQuestions,
  ...b2MoreQuestions, ...c1MoreQuestions, ...c2MoreQuestions,
};
