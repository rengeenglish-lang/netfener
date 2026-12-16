import "server-only";
import type { PracticeLevel } from "../content";
import type { LevelGuides } from "../guide-types";
import { a1Guides, a2Guides } from "./a-levels";
import { b1Guides, b2Guides } from "./b-levels";
import { c1Guides, c2Guides } from "./c-levels";

export const practiceGuides: Record<PracticeLevel, LevelGuides> = {
  A1: a1Guides, A2: a2Guides, B1: b1Guides, B2: b2Guides, C1: c1Guides, C2: c2Guides,
};
