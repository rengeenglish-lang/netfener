import type { PracticeLevel } from "../content";
import type { SpeakingTask, WritingTask } from "../learning-types";
import { a1MoreSpeaking, a1MoreWriting } from "./a1";
import { a2MoreSpeaking, a2MoreWriting } from "./a2";
import { b1MoreSpeaking, b1MoreWriting } from "./b1";

/** Netfener's added writing and speaking tasks (12 more of each per level). */
export const moreWritingByLevel: Record<PracticeLevel, WritingTask[]> = { A1: a1MoreWriting, A2: a2MoreWriting, B1: b1MoreWriting, B2: [], C1: [], C2: [] };
export const moreSpeakingByLevel: Record<PracticeLevel, SpeakingTask[]> = { A1: a1MoreSpeaking, A2: a2MoreSpeaking, B1: b1MoreSpeaking, B2: [], C1: [], C2: [] };
