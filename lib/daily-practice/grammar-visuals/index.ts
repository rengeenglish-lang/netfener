import { a1Visuals } from "./a1";
import { a2Visuals } from "./a2";
import { b1Visuals } from "./b1";
import { b2Visuals } from "./b2";
import { baseVisuals } from "./base";
import { c1Visuals } from "./c1";
import { c2Visuals } from "./c2";
import type { Visual } from "./types";

/** A picture for every grammar lesson, keyed by lesson id. */
export const grammarVisuals: Record<string, Visual> = {
  ...baseVisuals, ...a1Visuals, ...a2Visuals, ...b1Visuals, ...b2Visuals, ...c1Visuals, ...c2Visuals,
};
