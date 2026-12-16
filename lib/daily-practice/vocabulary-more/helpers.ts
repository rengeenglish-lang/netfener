import type { CommunicationMode, ExtendedVocabularyLesson } from "../learning-types";

type Entry = [word: string, meaning: string, example: string];

/** Builds a vocabulary topic in the same shape as the expansion topics. */
export const vt = (id: string, title: string, module: string, canDo: string, task: string, entries: Entry[], mode: CommunicationMode = "interaction"): ExtendedVocabularyLesson => ({
  id, title, module, canDo, task, mode, goal: canDo,
  words: entries.map(([word, meaning, example]) => ({ word, meaning, example })),
});
