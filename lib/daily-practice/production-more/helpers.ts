import type { PracticeLevel } from "../content";
import type { CommunicationMode, SpeakingTask, WritingTask } from "../learning-types";

/** Each level's writing length and speaking time, matching the studio's original tasks. */
const LIMITS: Record<PracticeLevel, { min: number; max: number; seconds: number }> = {
  A1: { min: 25, max: 60, seconds: 45 }, A2: { min: 50, max: 100, seconds: 75 }, B1: { min: 100, max: 160, seconds: 90 },
  B2: { min: 150, max: 220, seconds: 120 }, C1: { min: 200, max: 280, seconds: 150 }, C2: { min: 250, max: 350, seconds: 180 },
};

const asCanDo = (goal: string) => (goal.startsWith("I can ") ? goal : `I can ${goal.charAt(0).toLowerCase()}${goal.slice(1)}`);

/** Builders for one level's extra writing and speaking tasks (ids are prefixed, e.g. "a1-more-write-…"). */
export function production(level: PracticeLevel) {
  const { min, max, seconds } = LIMITS[level];
  const prefix = level.toLowerCase();
  const w = (id: string, title: string, module: string, canDo: string, prompt: string, checklist: string[], model: string, mode: CommunicationMode = "production"): WritingTask =>
    ({ id: `${prefix}-more-write-${id}`, title, module, canDo: asCanDo(canDo), task: prompt, prompt, mode, minWords: min, maxWords: max, checklist, model });
  const s = (id: string, title: string, module: string, canDo: string, scenario: string, prompt: string, preparation: string[], models: string[], checklist: string[], pronunciation: string, mode: CommunicationMode = "interaction"): SpeakingTask =>
    ({ id: `${prefix}-more-speak-${id}`, title, module, canDo: asCanDo(canDo), task: prompt, scenario, prompt, preparation, models, checklist, pronunciation, targetSeconds: seconds, mode });
  return { w, s, min, max };
}
