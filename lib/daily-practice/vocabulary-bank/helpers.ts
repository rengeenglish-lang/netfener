import type { CommunicationMode, ExtendedVocabularyLesson } from "../learning-types";

/**
 * Builds a vocabulary topic from a compact block: one word per line as "word | meaning | example".
 * Blank lines are ignored. Used for the large vocabulary bank that takes learners past 4,000 words by C2.
 */
export const vb = (id: string, title: string, module: string, canDo: string, task: string, block: string, mode: CommunicationMode = "interaction"): ExtendedVocabularyLesson => {
  const words = block.split("\n").map(line => line.trim()).filter(Boolean).map(line => {
    const [word, meaning, example] = line.split(" | ").map(part => part?.trim());
    if (!word || !meaning || !example) throw new Error(`Vocabulary line needs "word | meaning | example": ${line}`);
    return { word, meaning, example };
  });
  return { id, title, module, canDo, task, mode, goal: canDo, words };
};
