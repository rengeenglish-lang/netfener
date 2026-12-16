import type { PracticeQuestion } from "../content";
import type { ReceptiveLesson } from "../learning-types";

/** Shared builders for the extra reading sets; same shape as the original expansion readings. */
export const q = (prompt: string, options: string[], answer: number, explanation: string): PracticeQuestion => ({ prompt, options, answer, explanation });

// Authored questions tend to put the right answer in the same few slots.
// Rotate each question's options so the correct letter varies within a lesson
// and from lesson to lesson, in a stable (non-random) way.
const answerPattern = [0, 2, 3, 1, 2];
export function spreadAnswers(id: string, questions: PracticeQuestion[]): PracticeQuestion[] {
  const seed = [...id].reduce((sum, char) => (sum * 31 + char.charCodeAt(0)) >>> 0, 7);
  return questions.map((question, index) => {
    const size = question.options.length;
    const target = (seed + answerPattern[index % answerPattern.length]) % size;
    const shift = (question.answer - target + size) % size;
    return { ...question, options: question.options.map((_, i) => question.options[(i + shift) % size]), answer: target };
  });
}

export const r = (id: string, title: string, module: string, canDo: string, genre: string, context: string, paragraphs: [string, string, string], entries: [string, string, string][], questions: PracticeQuestion[], strategy: string, mediationTask: string): ReceptiveLesson => ({
  id, title, module, canDo, task: mediationTask, mode: "reception", genre, context, paragraphs,
  vocabulary: entries.map(([word, meaning, example]) => ({ word, meaning, example })),
  questions: spreadAnswers(id, questions), strategy, mediationTask,
});
