import type { PracticeLevel, PracticeVocabulary } from "../content";
import type { KelimeMotoruLesson } from "../kelime-motoru/practice";
import { IDIOM_MODULE, PHRASAL_MODULE, WORD_POWER_MODULE } from "./modules";

/** [phrase, English meaning, example containing the phrase, Turkish meaning] */
export type Entry = [word: string, meaning: string, example: string, meaningTr: string];
/** [word, part of speech code, English meaning, example, Turkish meaning] */
export type WordEntry = [word: string, pos: string, meaning: string, example: string, meaningTr: string];

const lesson = (module: string, id: string, title: string, canDo: string, task: string, words: PracticeVocabulary[]): KelimeMotoruLesson => ({
  id, title, goal: canDo, canDo, task, module, mode: "interaction", words,
});

/** Builders for one level: lesson ids are prefixed with the level so they never clash. */
export function builders(level: PracticeLevel) {
  const prefix = level.toLowerCase();
  return {
    phrasal: (id: string, title: string, canDo: string, task: string, entries: Entry[]) =>
      lesson(PHRASAL_MODULE, `${prefix}-pv-${id}`, title, canDo, task, entries.map(([word, meaning, example, meaningTr]) => ({ word, meaning, example, meaningTr, pos: "pv" }))),
    idioms: (id: string, title: string, canDo: string, task: string, entries: Entry[]) =>
      lesson(IDIOM_MODULE, `${prefix}-idioms-${id}`, title, canDo, task, entries.map(([word, meaning, example, meaningTr]) => ({ word, meaning, example, meaningTr, pos: "idiom" }))),
    words: (id: string, title: string, canDo: string, task: string, entries: WordEntry[]) =>
      lesson(WORD_POWER_MODULE, `${prefix}-wp-${id}`, title, canDo, task, entries.map(([word, pos, meaning, example, meaningTr]) => ({ word, pos, meaning, example, meaningTr }))),
  };
}
