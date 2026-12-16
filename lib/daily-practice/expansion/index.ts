import { a1Expansion } from "./a1";
import { a2Expansion } from "./a2";
import { b1Expansion } from "./b1";
import { b2Expansion } from "./b2";
import { c1Expansion } from "./c1";
import { c2Expansion } from "./c2";
import type { PracticeLevel } from "../content";
import type { LevelExpansion } from "../learning-types";

export const expansionByLevel: Record<PracticeLevel, LevelExpansion> = {
  A1: a1Expansion, A2: a2Expansion, B1: b1Expansion,
  B2: b2Expansion, C1: c1Expansion, C2: c2Expansion,
};
