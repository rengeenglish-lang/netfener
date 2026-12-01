import type { Artwork, CambridgeTest, Task } from "./types";
import vocabularyData from "./movers-vocabulary-artwork.json";
import sceneData from "./movers-scenes-artwork.json";

const vocabulary = vocabularyData as Record<string, Artwork>;
const scenes = sceneData as Record<string, Artwork>;

/** Pictures are keyed by their word and meaning, never by an ambiguous emoji glyph. */
function illustrateTask(task: Task, testId: string): Task {
  if (task.kind === "definitions" || task.kind === "word-bank") {
    return {
      ...task,
      bank: task.bank.map((item) => {
        const artwork = vocabulary[item.word];
        return artwork ? { ...item, artwork } : item;
      }),
    };
  }
  if (task.kind === "writing" && task.scene && scenes[testId]) {
    return { ...task, scene: { ...task.scene, artwork: scenes[testId] } };
  }
  return task;
}

/** Enriches visual metadata only; all questions, answer keys and scoring inputs stay intact. */
export function withMoversArtwork(test: CambridgeTest): CambridgeTest {
  if (test.level !== "movers") return test;
  return {
    ...test,
    papers: test.papers.map((paper) => ({
      ...paper,
      parts: paper.parts.map((part) => ({
        ...part,
        task: illustrateTask(part.task, test.id),
      })),
    })),
  };
}
