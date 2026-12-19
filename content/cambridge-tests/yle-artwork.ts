import type { Artwork, CambridgeTest, Task } from "./types";
import data from "./yle-artwork-placements.json";

type Placement = {
  testId: string;
  paperId: string;
  partIndex: number;
  kind: Task["kind"];
  path: (string | number)[];
  artwork: Artwork;
};

const byTest = new Map<string, Placement[]>();
for (const placement of data as Placement[]) {
  const entries = byTest.get(placement.testId) ?? [];
  entries.push(placement);
  byTest.set(placement.testId, entries);
}

/** Copy only the branch receiving visual metadata, preserving the source content. */
function attach(value: unknown, path: (string | number)[], artwork: Artwork): unknown {
  if (!value || typeof value !== "object") return value;
  if (!path.length) return { ...value, artwork };
  const [key, ...rest] = path;
  if (Array.isArray(value)) return value.map((item, i) => i === key ? attach(item, rest, artwork) : item);
  const object = value as Record<string, unknown>;
  return { ...object, [key]: attach(object[key], rest, artwork) };
}

/** Apply original YLE-style artwork without changing questions, audio or answer keys. */
export function withYLEArtwork(test: CambridgeTest): CambridgeTest {
  const placements = byTest.get(test.id);
  if (!placements) return test;
  return {
    ...test,
    papers: test.papers.map((paper) => ({
      ...paper,
      parts: paper.parts.map((part, partIndex) => ({
        ...part,
        task: placements
          .filter((entry) => entry.paperId === paper.id && entry.partIndex === partIndex && entry.kind === part.task.kind)
          .reduce((task, entry) => attach(task, entry.path, entry.artwork) as Task, part.task),
      })),
    })),
  };
}
