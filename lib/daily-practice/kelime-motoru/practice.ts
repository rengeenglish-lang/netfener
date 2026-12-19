import type { PracticeQuestion, PracticeVocabulary } from "../content";
import { seededRandom, shuffled } from "../games";
import type { CommunicationMode } from "../learning-types";

/**
 * Practice built from Kelime Motoru sets: mixed questions for each set, idiom questions, and a
 * review test after every three sets. Everything is derived from the set data and seeded by the
 * lesson id, so a learner always sees the same questions for the same set (saved answers stay valid).
 * Safe for the client: it imports no content.
 */

export const KELIME_MOTORU_MODULE = "Kelime Motoru";
export const SETS_PER_TEST = 3;
export const TEST_WORD_QUESTIONS = 24;
export const TEST_IDIOM_QUESTIONS = 6;

/**
 * An idiom or fixed expression. `meaning` is the English definition used everywhere; the Turkish
 * meaning and translation are only shown on cards when the site language is Turkish.
 */
export type PracticeIdiom = { idiom: string; meaning: string; example: string; meaningTr?: string; translation?: string };

export type KelimeMotoruLesson = {
  id: string; title: string; goal: string; canDo?: string; module?: string; mode?: CommunicationMode; task?: string;
  words: PracticeVocabulary[];
  idioms?: PracticeIdiom[];
  /** Review tests only: the sets they cover and their fixed questions. */
  review?: { sets: { id: string; title: string }[]; from: number; to: number };
  questions?: PracticeQuestion[];
};

export const idiomExample = (example: string) => example.replace(/[[\]]/g, "");
export const idiomUsed = (idiom: PracticeIdiom) => /\[([^\]]+)\]/.exec(idiom.example)?.[1] ?? idiom.idiom;

const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const core = (word: string) => word.replace(/\s*\(.*?\)\s*/g, " ").replace(/\s+/g, " ").trim();

/** The example with the word replaced by a gap, or null when the word is not in the sentence. */
export function gapSentence(word: string, example: string): string | null {
  const target = core(word);
  if (!target) return null;
  const match = new RegExp(`(?<![\\w'])${escape(target)}\\w*`, "i").exec(example);
  return match ? `${example.slice(0, match.index)}_____${example.slice(match.index + match[0].length)}` : null;
}

/** Four distinct options: the answer plus three distractors, in a seeded order. */
function choose(answer: string, pool: string[], random: () => number, ordered = false): { options: string[]; answer: number } | null {
  const candidates = [...new Set(pool.filter(item => item && item !== answer))];
  const others = (ordered ? candidates : shuffled(candidates, random)).slice(0, 3);
  if (others.length < 3) return null;
  const options = shuffled([answer, ...others], random);
  return { options, answer: options.indexOf(answer) };
}

type Kind = "meaning" | "word" | "gap";
const ORDER: Kind[] = ["meaning", "gap", "word"];

const mentions = (text: string, word: string) => {
  const target = core(word).toLocaleLowerCase("en");
  return target.length > 2 && new RegExp(`(?<![\\w'])${escape(target)}`, "i").test(text);
};

/**
 * A wrong option must really be wrong: not a word with the same definition, and not a word that the
 * definition itself uses ("totally" = "completely" must never sit next to "completely").
 */
const safeDistractor = (item: PracticeVocabulary, other: PracticeVocabulary) =>
  other.word !== item.word && other.meaning !== item.meaning && !mentions(other.meaning, item.word) && !mentions(item.meaning, other.word);

function wordQuestion(item: PracticeVocabulary, kind: Kind, pool: PracticeVocabulary[], random: () => number): PracticeQuestion | null {
  const explanation = `${item.word}: ${item.meaning}. ${item.example}`;
  // Distractors of the same part of speech first, so the grammar of the sentence gives nothing away.
  const others = shuffled(pool.filter(other => safeDistractor(item, other)), random);
  const words = [...others.filter(other => item.pos && other.pos === item.pos), ...others.filter(other => !item.pos || other.pos !== item.pos)].map(other => other.word);
  if (kind === "word") {
    const pick = choose(item.meaning, others.map(other => other.meaning), random);
    return pick && { prompt: `What does “${item.word}” mean?`, ...pick, explanation };
  }
  if (kind === "gap") {
    // The definition is part of the prompt: in a set of synonyms or numbers, several words could fit the gap.
    const gap = gapSentence(item.word, item.example);
    const pick = gap && choose(item.word, words, random, true);
    return pick ? { prompt: `Complete the sentence (${item.meaning}): ${gap}`, ...pick, explanation } : null;
  }
  const pick = choose(item.word, words, random, true);
  return pick && { prompt: `Which word means “${item.meaning}”?`, ...pick, explanation };
}

/** One question per word, cycling through three kinds; a kind that does not fit falls back to the next. */
export function setQuestions(words: PracticeVocabulary[], seed: string, pool: PracticeVocabulary[] = words): PracticeQuestion[] {
  const random = seededRandom(`${seed}:mix`);
  const questions: PracticeQuestion[] = [];
  const prompts = new Set<string>();
  words.forEach((item, index) => {
    for (let step = 0; step < ORDER.length; step += 1) {
      const question = wordQuestion(item, ORDER[(index + step) % ORDER.length], pool, random);
      if (question && !prompts.has(question.prompt)) { prompts.add(question.prompt); questions.push(question); return; }
    }
  });
  return questions;
}

/** Two questions per idiom: its meaning, then the idiom in its example sentence. */
export function idiomQuestions(idioms: PracticeIdiom[], seed: string, pool: PracticeIdiom[] = idioms, kinds: ("meaning" | "gap")[] = ["meaning", "gap"]): PracticeQuestion[] {
  const random = seededRandom(`${seed}:idioms`);
  const questions: PracticeQuestion[] = [];
  for (const idiom of idioms) {
    const explanation = `${idiom.idiom}: ${idiom.meaning}. ${idiomExample(idiom.example)}`;
    if (kinds.includes("meaning")) {
      const pick = choose(idiom.meaning, pool.map(other => other.meaning), random);
      if (pick) questions.push({ prompt: `What does “${idiom.idiom}” mean?`, ...pick, explanation });
    }
    if (kinds.includes("gap")) {
      const used = idiomUsed(idiom);
      const pick = choose(used, pool.map(idiomUsed), random);
      if (pick) questions.push({ prompt: `Complete the sentence: ${idiom.example.replace(/\[[^\]]+\]/, "_____")}`, ...pick, explanation });
    }
  }
  return questions;
}

const setNumber = (id: string) => Number(/-km-(\d+)$/.exec(id)?.[1] ?? NaN);

/** Builds the review test for a group of consecutive sets. */
export function reviewTest(sets: KelimeMotoruLesson[], index: number, levelIdioms: PracticeIdiom[]): KelimeMotoruLesson {
  const level = sets[0].id.split("-")[0];
  const from = setNumber(sets[0].id);
  const to = setNumber(sets[sets.length - 1].id);
  const id = `${level}-km-test-${index}`;
  const random = seededRandom(id);
  const words = sets.flatMap(set => set.words);
  const idioms = sets.flatMap(set => set.idioms ?? []);
  const chosenWords = shuffled(words, random).slice(0, TEST_WORD_QUESTIONS);
  const chosenIdioms = shuffled(idioms, random).slice(0, TEST_IDIOM_QUESTIONS);
  const questions = [
    ...setQuestions(chosenWords, id, words),
    ...idiomQuestions(chosenIdioms, id, levelIdioms.length >= 4 ? levelIdioms : idioms, ["meaning"]),
  ];
  const canDo = `I can recall and use the words and idioms from sets ${from}–${to}.`;
  return {
    id, title: `Review test ${index}: Sets ${from}–${to}`, module: KELIME_MOTORU_MODULE, canDo, goal: canDo, mode: "interaction",
    words, idioms, questions: shuffled(questions, random),
    review: { sets: sets.map(set => ({ id: set.id, title: set.title })), from, to },
  };
}

/**
 * The vocabulary list with a review test after every three Kelime Motoru sets. A level whose
 * set count is not a multiple of three ends with a test on its last three sets.
 */
export function withReviewTests<T extends KelimeMotoruLesson>(lessons: T[]): (T | KelimeMotoruLesson)[] {
  const sets = lessons.filter(lesson => lesson.module === KELIME_MOTORU_MODULE && !lesson.review);
  if (sets.length === 0) return lessons;
  const levelIdioms = sets.flatMap(set => set.idioms ?? []);
  const after = new Map<string, KelimeMotoruLesson>();
  let count = 0;
  for (let end = SETS_PER_TEST; end <= sets.length; end += SETS_PER_TEST) {
    count += 1;
    after.set(sets[end - 1].id, reviewTest(sets.slice(end - SETS_PER_TEST, end), count, levelIdioms));
  }
  if (sets.length % SETS_PER_TEST && sets.length >= SETS_PER_TEST) {
    count += 1;
    after.set(sets[sets.length - 1].id, reviewTest(sets.slice(-SETS_PER_TEST), count, levelIdioms));
  }
  return lessons.flatMap(lesson => after.has(lesson.id) ? [lesson, after.get(lesson.id)!] : [lesson]);
}
