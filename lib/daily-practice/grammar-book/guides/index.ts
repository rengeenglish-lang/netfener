import type { FormGuide } from "../../learning-types";
import { a1Guides } from "./a1";
import { a2Guides } from "./a2";
import { b1Guides } from "./b1";
import { b2Guides } from "./b2";
import { c1Guides } from "./c1";
import { c2Guides } from "./c2";

/** Form guide for every grammar lesson, keyed by lesson id. */
export const grammarGuides: Record<string, FormGuide> = {
  ...a1Guides, ...a2Guides, ...b1Guides, ...b2Guides, ...c1Guides, ...c2Guides,
};
