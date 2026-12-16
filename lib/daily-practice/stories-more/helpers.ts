import type { PracticeLesson, PracticeLevel, PracticeLevelContent } from "../content";
import { spreadAnswers } from "../reading/helpers";

/** [prompt, correct answer, three distractors, explanation] */
export type StoryQuestion = [string, string, [string, string, string], string];
export type StoryLevel = {
  p: [string, string, string];
  v: [string, string, string][];
  q: StoryQuestion[];
  /** Five sentences to read aloud; picked from the story when omitted. */
  s?: string[];
};

/** Five evenly spaced, comfortably long sentences from the story for speaking practice. */
export function pickSentences(paragraphs: string[], count = 5): string[] {
  const all = paragraphs.flatMap(paragraph => paragraph.split(/(?<=[.!?])\s+(?=[A-Z"'‘“])/)).map(sentence => sentence.trim()).filter(Boolean);
  const words = (sentence: string) => sentence.split(/\s+/).length;
  const usable = all.filter(sentence => words(sentence) >= 4 && words(sentence) <= 26);
  const pool = usable.length >= count ? usable : all;
  if (pool.length <= count) return pool;
  return Array.from({ length: count }, (_, index) => pool[Math.round(index * (pool.length - 1) / (count - 1))]);
}

function level(id: string, input: StoryLevel): PracticeLevelContent {
  return {
    paragraphs: input.p,
    vocabulary: input.v.map(([word, meaning, example]) => ({ word, meaning, example })),
    questions: spreadAnswers(id, input.q.map(([prompt, correct, distractors, explanation]) => ({ prompt, options: [correct, ...distractors], answer: 0, explanation }))),
    sentences: input.s ?? pickSentences(input.p),
  };
}

export function story(id: string, title: string, topic: string, description: string, levels: Record<PracticeLevel, StoryLevel>): PracticeLesson {
  return {
    id, title, topic, description,
    levels: Object.fromEntries(Object.entries(levels).map(([name, input]) => [name, level(`${id}-${name}`, input)])) as Record<PracticeLevel, PracticeLevelContent>,
  };
}
