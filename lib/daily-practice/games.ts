import type { PracticeVocabulary } from "./content";

export type WordSearchWord = {
  word: string;
  source: string;
  meaning: string;
  path: number[];
};

export type WordSearchPuzzle = {
  size: number;
  cells: string[];
  words: WordSearchWord[];
};

export type SentenceToken = { id: string; text: string };

export function seededRandom(seed: string): () => number {
  let value = 2166136261;
  for (let index = 0; index < seed.length; index += 1) {
    value = Math.imul(value ^ seed.charCodeAt(index), 16777619);
  }
  return () => {
    value += 0x6d2b79f5;
    let next = Math.imul(value ^ (value >>> 15), 1 | value);
    next ^= next + Math.imul(next ^ (next >>> 7), 61 | next);
    return ((next ^ (next >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffled<T>(items: readonly T[], random: () => number): T[] {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index -= 1) {
    const other = Math.floor(random() * (index + 1));
    [result[index], result[other]] = [result[other], result[index]];
  }
  return result;
}

/** A phrase contributes its first eligible single word; repeated words appear once. */
export function getGameWords(vocabulary: PracticeVocabulary[]): Array<Omit<WordSearchWord, "path">> {
  const words = new Set<string>();
  const result: Array<Omit<WordSearchWord, "path">> = [];
  for (const item of vocabulary) {
    const parts = item.word.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toUpperCase().match(/[A-Z]+/g) ?? [];
    const word = parts.find((part) => part.length >= 3 && part.length <= 14);
    if (!word || words.has(word)) continue;
    words.add(word);
    result.push({ word, source: item.word, meaning: item.meaning });
    if (result.length === 5) break;
  }
  return result;
}

/** All selected cells in a horizontal, vertical or 45-degree diagonal line. */
export function getSelectionPath(start: number, end: number, size: number): number[] | null {
  if (!Number.isInteger(size) || size < 1 || !Number.isInteger(start) || !Number.isInteger(end)) return null;
  if (start < 0 || end < 0 || start >= size * size || end >= size * size) return null;
  const startRow = Math.floor(start / size);
  const startColumn = start % size;
  const rowDifference = Math.floor(end / size) - startRow;
  const columnDifference = end % size - startColumn;
  if (rowDifference !== 0 && columnDifference !== 0 && Math.abs(rowDifference) !== Math.abs(columnDifference)) return null;
  const length = Math.max(Math.abs(rowDifference), Math.abs(columnDifference)) + 1;
  return Array.from({ length }, (_, offset) => (startRow + Math.sign(rowDifference) * offset) * size + startColumn + Math.sign(columnDifference) * offset);
}

const directions = [[0, 1], [1, 0], [1, 1], [1, -1], [0, -1], [-1, 0], [-1, -1], [-1, 1]] as const;

/** A seed always produces the same puzzle. Every target is guaranteed to be placed. */
export function createWordSearch(vocabulary: PracticeVocabulary[], seed: string): WordSearchPuzzle {
  const random = seededRandom(seed);
  const targets = getGameWords(vocabulary);
  const size = Math.max(8, ...targets.map((item) => item.word.length));
  let cells = Array<string>(size * size).fill("");
  let words: WordSearchWord[] = [];
  const ordered = [...targets].sort((first, second) => second.word.length - first.word.length);
  let needsFallback = false;

  for (const target of ordered) {
    let placed = false;
    const starts = shuffled(Array.from({ length: cells.length }, (_, index) => index), random);
    for (const [rowStep, columnStep] of shuffled(directions, random)) {
      for (const start of starts) {
        const row = Math.floor(start / size);
        const column = start % size;
        const endRow = row + rowStep * (target.word.length - 1);
        const endColumn = column + columnStep * (target.word.length - 1);
        if (endRow < 0 || endColumn < 0 || endRow >= size || endColumn >= size) continue;
        const path = getSelectionPath(start, endRow * size + endColumn, size)!;
        if (!path.every((cell, index) => cells[cell] === "" || cells[cell] === target.word[index])) continue;
        path.forEach((cell, index) => { cells[cell] = target.word[index]; });
        words.push({ ...target, path });
        placed = true;
        break;
      }
      if (placed) break;
    }
    if (!placed) {
      needsFallback = true;
      break;
    }
  }

  // Long words can conflict in a small grid. Separate rows guarantee a complete
  // playable puzzle rather than silently omitting a vocabulary target.
  if (needsFallback) {
    cells = Array<string>(size * size).fill("");
    words = [];
    const rows = shuffled(Array.from({ length: size }, (_, index) => index), random);
    ordered.forEach((target, index) => {
      const reverse = random() > 0.5;
      const column = Math.floor(random() * (size - target.word.length + 1));
      const start = rows[index] * size + column + (reverse ? target.word.length - 1 : 0);
      const end = rows[index] * size + column + (reverse ? 0 : target.word.length - 1);
      const path = getSelectionPath(start, end, size)!;
      path.forEach((cell, letter) => { cells[cell] = target.word[letter]; });
      words.push({ ...target, path });
    });
  }

  cells = cells.map((letter) => letter || String.fromCharCode(65 + Math.floor(random() * 26)));
  return { size, cells, words: targets.map((target) => words.find((item) => item.word === target.word)!) };
}

/** Accept either direction, including a valid accidental occurrence of a target. */
export function findWordFromSelection(puzzle: WordSearchPuzzle, start: number, end: number): { word: WordSearchWord; path: number[] } | null {
  const path = getSelectionPath(start, end, puzzle.size);
  if (!path) return null;
  const letters = path.map((cell) => puzzle.cells[cell]).join("");
  const reversed = [...letters].reverse().join("");
  const word = puzzle.words.find((target) => target.word === letters || target.word === reversed);
  return word ? { word, path } : null;
}

/** Punctuation stays attached; token IDs distinguish repeated words. */
export function createSentenceTokens(sentence: string, seed: string): SentenceToken[] {
  const original = sentence.trim().split(/\s+/).filter(Boolean).map((text, index) => ({ id: `token-${index}`, text }));
  const result = shuffled(original, seededRandom(seed));
  if (result.length > 1 && result.every((token, index) => token.id === original[index].id)) result.push(result.shift()!);
  return result;
}

export function isSentenceCorrect(sentence: string, selectedWords: string[]): boolean {
  return selectedWords.join(" ") === sentence.trim().replace(/\s+/g, " ");
}

/* ---------- More games: memory match, unscramble, fill the gap, balloon pop ---------- */

export type MemoryCard = { id: string; pair: number; face: string; kind: "word" | "meaning" };
export type GapQuestion = { before: string; after: string; answer: string; options: string[]; meaning: string };

const lettersOnly = (text: string) => text.normalize("NFKD").replace(/[̀-ͯ]/g, "").toUpperCase().replace(/[^A-Z]/g, "");

/** Words that work in letter games: a single word of 3–12 letters, no repeats. */
export function getLetterWords(vocabulary: PracticeVocabulary[]): { word: string; meaning: string }[] {
  const seen = new Set<string>();
  const result: { word: string; meaning: string }[] = [];
  for (const item of vocabulary) {
    const word = item.word.trim();
    if (!/^[A-Za-z]{3,12}$/.test(word)) continue;
    const key = word.toUpperCase();
    if (seen.has(key)) continue;
    seen.add(key);
    result.push({ word: key, meaning: item.meaning });
  }
  return result;
}

/** Up to `pairs` word–meaning pairs as a shuffled deck of face-down cards. */
export function createMemoryDeck(vocabulary: PracticeVocabulary[], seed: string, pairs = 6): MemoryCard[] {
  const random = seededRandom(seed);
  const chosen = shuffled(vocabulary.filter(item => item.word.trim() && item.meaning.trim()), random).slice(0, pairs);
  const cards = chosen.flatMap((item, pair): MemoryCard[] => [
    { id: `w${pair}`, pair, face: item.word, kind: "word" },
    { id: `m${pair}`, pair, face: item.meaning, kind: "meaning" },
  ]);
  return shuffled(cards, random);
}

/** The letters of a word in a new order that never spells the word itself. */
export function scrambleWord(word: string, seed: string): string[] {
  const letters = lettersOnly(word).split("");
  if (new Set(letters).size < 2) return letters;
  const random = seededRandom(seed);
  for (let attempt = 0; attempt < 12; attempt += 1) {
    const mixed = shuffled(letters, random);
    if (mixed.join("") !== letters.join("")) return mixed;
  }
  return [...letters.slice(1), letters[0]];
}

/** Example sentences with the target word blanked out, plus three other words from the topic as options. */
export function createGapQuestions(vocabulary: PracticeVocabulary[], seed: string): GapQuestion[] {
  const random = seededRandom(seed);
  const words = vocabulary.map(item => item.word.trim()).filter(Boolean);
  const questions: GapQuestion[] = [];
  for (const item of vocabulary) {
    const word = item.word.trim();
    const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const match = new RegExp(`\\b${escaped}\\w*`, "i").exec(item.example);
    if (!match || words.length < 4) continue;
    const others = shuffled(words.filter(other => other.toLowerCase() !== word.toLowerCase()), random).slice(0, 3);
    if (others.length < 3) continue;
    questions.push({
      before: item.example.slice(0, match.index),
      after: item.example.slice(match.index + match[0].length),
      answer: word,
      options: shuffled([word, ...others], random),
      meaning: item.meaning,
    });
  }
  return shuffled(questions, random);
}

/** The word with unguessed letters hidden as underscores. */
export function maskWord(word: string, guessed: ReadonlySet<string>): string[] {
  return lettersOnly(word).split("").map(letter => guessed.has(letter) ? letter : "_");
}
