import type { PracticeQuestion, PracticeVocabulary } from "./content";

export function vocabularyQuestions(lesson: { words: PracticeVocabulary[] }): PracticeQuestion[] {
  return lesson.words.map((item, index) => {
    const choices = Array.from({ length: 4 }, (_, offset) => lesson.words[(index + offset) % lesson.words.length]);
    const answer = index % 4;
    const rotated = choices.map((_, position) => choices[(position - answer + 4) % 4]);
    return { prompt: `Which expression means “${item.meaning}”?`, options: rotated.map(word => word.word), answer, explanation: `${item.word}: ${item.meaning}. ${item.example}` };
  });
}
