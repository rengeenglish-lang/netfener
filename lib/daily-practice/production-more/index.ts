import type { PracticeLevel } from "../content";
import type { SpeakingTask, WritingTask } from "../learning-types";
import { a1MoreSpeaking, a1MoreWriting } from "./a1";
import { a2MoreSpeaking, a2MoreWriting } from "./a2";
import { b1MoreSpeaking, b1MoreWriting } from "./b1";
import { b2MoreSpeaking, b2MoreWriting } from "./b2";
import { c1MoreSpeaking, c1MoreWriting } from "./c1";
import { c2MoreSpeaking, c2MoreWriting } from "./c2";

/** Netfener's added writing and speaking tasks (12 more of each per level). */
export const moreWritingByLevel: Record<PracticeLevel, WritingTask[]> = { A1: a1MoreWriting, A2: a2MoreWriting, B1: b1MoreWriting, B2: b2MoreWriting, C1: c1MoreWriting, C2: c2MoreWriting };
export const moreSpeakingByLevel: Record<PracticeLevel, SpeakingTask[]> = { A1: a1MoreSpeaking, A2: a2MoreSpeaking, B1: b1MoreSpeaking, B2: b2MoreSpeaking, C1: c1MoreSpeaking, C2: c2MoreSpeaking };
