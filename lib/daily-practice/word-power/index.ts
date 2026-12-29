import type { PracticeLevel } from "../content";
import type { KelimeMotoruLesson } from "../kelime-motoru/practice";
import { a1WordPower } from "./a1";
import { a2WordPower } from "./a2";
import { b1WordPower } from "./b1";
import { b2WordPower } from "./b2";
import { c1WordPower } from "./c1";
import { c2WordPower } from "./c2";

/**
 * Extra vocabulary for every level, in three modules: phrasal verbs, idioms and fixed expressions,
 * and "Word power" topics. Every item has an English definition, an example and a Turkish meaning
 * (shown on the Turkish site), and none repeats an item taught elsewhere in the practice studio.
 */
export const wordPowerByLevel: Record<PracticeLevel, KelimeMotoruLesson[]> = {
  A1: a1WordPower, A2: a2WordPower, B1: b1WordPower, B2: b2WordPower, C1: c1WordPower, C2: c2WordPower,
};
