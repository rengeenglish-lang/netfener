import type { Artwork, CambridgeTest, Task } from "./types";
import vocabularyData from "./flyers-vocabulary-artwork.json";
import storyData from "./flyers-stories-artwork.json";

const vocabulary = vocabularyData as Record<string, Artwork>;
const stories = storyData as Record<string, Artwork[]>;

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
  if (task.kind === "writing" && task.pics && stories[testId]) {
    return {
      ...task,
      pics: task.pics.map((pic, index) => {
        const artwork = stories[testId][index];
        return artwork ? { ...pic, artwork } : pic;
      }),
    };
  }
  return task;
}

/** Add reviewed pictures while preserving the original content and story order. */
export function withFlyersArtwork(test: CambridgeTest): CambridgeTest {
  if (test.level !== "flyers") return test;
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
