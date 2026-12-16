import type { PracticeLevel } from "../content";
import type { ReceptiveLesson } from "../learning-types";
import { a1MoreReading } from "./a1";
import { a2MoreReading } from "./a2";
import { b1MoreReading } from "./b1";
import { b2MoreReading } from "./b2";
import { c1MoreReading } from "./c1";
import { c2MoreReading } from "./c2";

/** Netfener's added original readings (15 more per level), on top of the studio's original set. */
export const moreReadingByLevel: Record<PracticeLevel, ReceptiveLesson[]> = {
  A1: a1MoreReading, A2: a2MoreReading, B1: b1MoreReading, B2: b2MoreReading, C1: c1MoreReading, C2: c2MoreReading,
};
