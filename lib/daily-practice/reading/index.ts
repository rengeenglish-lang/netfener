import type { PracticeLevel } from "../content";
import type { ReceptiveLesson } from "../learning-types";
import { a1ExtraReading } from "./a1";
import { a2ExtraReading } from "./a2";
import { b1ExtraReading } from "./b1";
import { b2ExtraReading } from "./b2";
import { c1ExtraReading } from "./c1";
import { c2ExtraReading } from "./c2";

/** Six more original readings per level, so each level has ten across personal, public, work and study domains. */
export const extraReadingByLevel: Record<PracticeLevel, ReceptiveLesson[]> = {
  A1: a1ExtraReading, A2: a2ExtraReading, B1: b1ExtraReading,
  B2: b2ExtraReading, C1: c1ExtraReading, C2: c2ExtraReading,
};
