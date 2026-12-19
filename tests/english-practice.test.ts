import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { grammarLessons, vocabularyLessons, readingLessons, writingTasks, speakingTasks } from "../lib/daily-practice/curriculum";
import { practiceLessons } from "../lib/daily-practice/content";
import type { KelimeMotoruLesson } from "../lib/daily-practice/kelime-motoru/practice";

const LEVELS = ["A1", "A2", "B1", "B2", "C1", "C2"] as const;

test("every CEFR level has lessons in each English practice section", () => {
  for (const level of LEVELS) {
    for (const [name, bank] of Object.entries({ grammarLessons, vocabularyLessons, readingLessons, writingTasks, speakingTasks })) {
      assert.ok((bank as Record<string, unknown[]>)[level]?.length > 0, `${name} ${level}`);
    }
  }
  assert.ok(practiceLessons.length > 0);
});

test("the practice studio links stay inside Netfener and carry Netfener branding", () => {
  for (const file of readdirSync("components/daily-practice")) {
    const text = readFileSync(`components/daily-practice/${file}`, "utf8");
    assert.doesNotMatch(text, /\$\{locale\}\//, `${file} still builds /{locale}/ links`);
    assert.doesNotMatch(text, /novatalky/i, `${file} still mentions the old brand`);
    assert.doesNotMatch(text, /\b(?:bg|text|border)-(?:indigo|violet|purple|nova)\b|-(?:indigo|violet|purple)-\d/, `${file} still uses the old purple palette`);
  }
});

test("pronunciation check matches the words that were heard, in order", async () => {
  const { comparePronunciation, wordsOf, speakable } = await import("../lib/daily-practice/pronunciation");
  assert.deepEqual(wordsOf("I've got *two* tickets — it's great!"), ["i've", "got", "2", "tickets", "it's", "great"]);
  assert.equal(speakable("INCORRECT: She *go* home."), "She go home.");
  const perfect = comparePronunciation("It's raining in London today.", "it is raining in london today");
  assert.equal(perfect.score, 100);
  const partial = comparePronunciation("She walks to school every morning.", "she works to school every morning");
  assert.deepEqual(partial.matched, [true, false, true, true, true, true]);
  assert.equal(partial.score, 83);
  assert.equal(comparePronunciation("Good morning", "").score, 0);
});

test("every reading lesson is well formed and has a unique id", () => {
  const ids = new Set<string>();
  for (const level of LEVELS) {
    for (const lesson of readingLessons[level]) {
      assert.ok(!ids.has(lesson.id), `duplicate id ${lesson.id}`);
      ids.add(lesson.id);
      assert.equal(lesson.paragraphs.length, 3, lesson.id);
      assert.equal(lesson.questions.length, 5, lesson.id);
      for (const question of lesson.questions) {
        assert.ok(question.answer >= 0 && question.answer < question.options.length, `${lesson.id}: ${question.prompt}`);
        assert.equal(new Set(question.options).size, question.options.length, `${lesson.id}: repeated option in "${question.prompt}"`);
      }
      assert.ok(lesson.vocabulary.length >= 4, lesson.id);
    }
  }
});

test("writing models fit their word limits and speaking tasks are complete", () => {
  const count = (text: string) => text.split(/\s+/).filter(Boolean).length;
  for (const level of LEVELS) {
    const ids = new Set<string>();
    for (const task of writingTasks[level]) {
      assert.ok(!ids.has(task.id), `duplicate ${task.id}`); ids.add(task.id);
      if (task.id.includes("-more-")) {
        const words = count(task.model);
        assert.ok(words >= task.minWords * 0.9 && words <= task.maxWords * 1.1, `${task.id}: model has ${words} words, limits ${task.minWords}–${task.maxWords}`);
        assert.ok(task.checklist.length >= 4, task.id);
      }
    }
    for (const task of speakingTasks[level]) {
      assert.ok(!ids.has(task.id), `duplicate ${task.id}`); ids.add(task.id);
      assert.ok(task.models.length >= 4 && task.preparation.length >= 3 && task.checklist.length >= 4, task.id);
    }
  }
});

test("every grammar lesson has a guide-ready shape and ten valid questions", () => {
  for (const level of LEVELS) {
    const ids = new Set<string>();
    for (const lesson of grammarLessons[level]) {
      assert.ok(!ids.has(lesson.id), `duplicate ${lesson.id}`); ids.add(lesson.id);
      if (!lesson.id.includes("-more-")) continue;
      assert.equal(lesson.questions.length, 10, lesson.id);
      assert.ok(lesson.guide && lesson.guide.steps.length >= 3 && lesson.guide.remember.length >= 2, lesson.id);
      assert.ok(lesson.examples.length >= 4, lesson.id);
      for (const question of lesson.questions) {
        assert.ok(question.answer >= 0 && question.answer < question.options.length, `${lesson.id}: ${question.prompt}`);
        assert.equal(new Set(question.options).size, question.options.length, `${lesson.id}: repeated option in "${question.prompt}"`);
      }
    }
  }
});

test("every daily story is complete at all six levels", () => {
  const ids = new Set<string>();
  for (const lesson of practiceLessons) {
    assert.ok(!ids.has(lesson.id), `duplicate story ${lesson.id}`); ids.add(lesson.id);
    for (const level of LEVELS) {
      const content = lesson.levels[level];
      assert.ok(content, `${lesson.id} is missing ${level}`);
      assert.ok(content.paragraphs.length >= 3 && content.paragraphs.length <= 4, `${lesson.id} ${level}`);
      assert.equal(content.vocabulary.length, 5, `${lesson.id} ${level}`);
      assert.equal(content.questions.length, 10, `${lesson.id} ${level}`);
      assert.equal(content.sentences.length, 5, `${lesson.id} ${level}`);
      for (const question of content.questions) {
        assert.ok(question.answer >= 0 && question.answer < question.options.length, `${lesson.id} ${level}: ${question.prompt}`);
        assert.equal(new Set(question.options).size, question.options.length, `${lesson.id} ${level}: repeated option in "${question.prompt}"`);
      }
    }
  }
});

test("every Kelime Motoru word is in İngilizce pratik, one topic per set, with its own set title", async () => {
  const { kelimeMotoruByLevel, KELIME_MOTORU_MODULE } = await import("../lib/daily-practice/kelime-motoru");
  const { KELIME_MOTORU_SET_TITLES } = await import("../lib/daily-practice/kelime-motoru/set-titles");
  const { levelWords, setCount } = await import("../lib/vocabulary/content");
  const { LEXICON_LEVELS } = await import("../lib/vocabulary/levels");
  for (const { code } of LEXICON_LEVELS) {
    const topics = kelimeMotoruByLevel[code];
    assert.equal(topics.length, setCount(code), code);
    assert.equal(KELIME_MOTORU_SET_TITLES[code].length, topics.length, `${code} set titles`);
    const practised = topics.flatMap(topic => topic.words.map(word => word.word));
    assert.deepEqual(practised, levelWords(code).map(word => word.word), `${code} words`);
    topics.forEach((topic, index) => {
      const [title, firstWord] = KELIME_MOTORU_SET_TITLES[code][index];
      assert.equal(topic.words[0].word, firstWord, `${code} set ${index + 1} title "${title}" no longer starts with its first word`);
      assert.equal(topic.title, `Set ${index + 1}: ${title}`);
      assert.equal(topic.module, KELIME_MOTORU_MODULE);
      assert.ok(topic.words.every(word => word.meaning && word.example), topic.id);
    });
    assert.ok(topics.every(topic => vocabularyLessons[code].some(lesson => lesson.id === topic.id)), `${code} topics listed in the vocabulary tab`);
  }
  for (const level of LEVELS) assert.equal(new Set(vocabularyLessons[level].map(lesson => lesson.id)).size, vocabularyLessons[level].length, `${level} duplicate vocabulary ids`);
});

test("each practice page only receives the lesson lists it shows", async () => {
  const { getPracticePageData } = await import("../lib/daily-practice/library.server");
  const home = getPracticePageData("B1", "2026-12-18", "home");
  assert.equal(home.vocabulary.length, 0);
  assert.equal(home.grammar.length, 0);
  assert.ok(home.counts.words > 1000);
  assert.ok(getPracticePageData("B1", "2026-12-18", "vocabulary").vocabulary.length > 100);
  assert.ok(getPracticePageData("B1", "2026-12-18", "word-games").vocabulary.length > 100);
  assert.ok(getPracticePageData("B1", "2026-12-18", "grammar").grammar.length > 0);
  assert.ok(getPracticePageData("B1", "2026-12-18", "reading").reading.length > 0);
});

test("every Kelime Motoru set has three well-formed idioms, unique across levels", async () => {
  const { KELIME_MOTORU_IDIOMS } = await import("../lib/daily-practice/kelime-motoru/idioms");
  const { setCount } = await import("../lib/vocabulary/content");
  const seen = new Map<string, string>();
  for (const [level, sets] of Object.entries(KELIME_MOTORU_IDIOMS)) {
    const keys = Object.keys(sets).map(Number);
    if (keys.length === 0) continue;
    assert.deepEqual(keys, Array.from({ length: setCount(level as "A1") }, (_, index) => index + 1), `${level} covers every set`);
    for (const [set, idioms] of Object.entries(sets)) {
      assert.equal(idioms.length, 3, `${level} set ${set}`);
      for (const [idiom, meaning, example, translation, meaningEn] of idioms) {
        assert.ok(idiom && meaning && example && translation && meaningEn, `${level} ${set} ${idiom}`);
        assert.equal(example.match(/\[[^\]]+\]/g)?.length, 1, `${idiom}: mark the idiom once in its example`);
        const key = idiom.toLocaleLowerCase("en").replace(/[^a-z ]/g, "");
        assert.ok(!seen.has(key), `${idiom} repeats ${seen.get(key)}`);
        seen.set(key, `${level} ${set}`);
      }
    }
  }
});

test("Kelime Motoru sets get one mixed question per word and a review test after every three sets", async () => {
  const { kelimeMotoruByLevel } = await import("../lib/daily-practice/kelime-motoru");
  const { setQuestions, withReviewTests, idiomQuestions, SETS_PER_TEST } = await import("../lib/daily-practice/kelime-motoru/practice");
  // An idiom that is also a word of its level would repeat a question in that level's review tests.
  const norm = (text: string) => text.toLowerCase().replace(/\s*\(.*?\)/g, "").replace(/[?!.,]/g, "").replace(/\b(someone's|someone|your|my|his|her|their|one's)\b/g, "").replace(/^(a|an|the)\s+/, "").replace(/\s+/g, " ").trim();
  for (const sets of Object.values(kelimeMotoruByLevel)) {
    const words = new Set(sets.flatMap(set => set.words.map(word => norm(word.word))));
    for (const set of sets) {
      for (const idiom of set.idioms ?? []) assert.ok(!words.has(norm(idiom.idiom)), `${set.id}: “${idiom.idiom}” is also a word of this level`);
      const questions = setQuestions(set.words, set.id);
      assert.equal(questions.length, set.words.length, set.id);
      for (const question of [...questions, ...idiomQuestions(set.idioms ?? [], set.id, sets.flatMap(item => item.idioms ?? []))]) {
        assert.equal(new Set(question.options).size, 4, `${set.id}: ${question.prompt}`);
        assert.ok(question.answer >= 0 && question.answer < 4);
      }
    }
    if (!sets.length) continue;
    const list = withReviewTests<KelimeMotoruLesson>(sets);
    const tests = list.filter(item => item.review);
    assert.equal(tests.length, Math.ceil(sets.length / SETS_PER_TEST), sets[0].id);
    list.forEach((item, index) => {
      if (!item.review) return;
      assert.equal(item.review.sets.length, SETS_PER_TEST);
      assert.equal(list[index - 1].id, item.review.sets.at(-1)!.id, `${item.id} follows its last set`);
      assert.ok(item.questions!.length >= 24 && item.questions!.length <= 30, item.id);
      assert.equal(new Set(item.questions!.map(question => question.prompt)).size, item.questions!.length, `${item.id} repeats a question`);
    });
  }
});

test("every Kelime Motoru word has an English definition, in set order", async () => {
  const { KELIME_MOTORU_DEFINITIONS } = await import("../content/vocabulary/definitions");
  const { setCount, setWords } = await import("../lib/vocabulary/content");
  for (const [level, sets] of Object.entries(KELIME_MOTORU_DEFINITIONS)) {
    const code = level as "A1";
    assert.equal(Object.keys(sets).length, setCount(code), `${level} covers every set`);
    for (let n = 1; n <= setCount(code); n += 1) {
      const words = setWords(code, n).map(word => word.word);
      assert.deepEqual(sets[n].map(([word]) => word), words, `${level} set ${n}`);
      for (const [word, definition] of sets[n]) assert.ok(definition.trim(), `${level} ${word}`);
    }
  }
});

test("Kelime Motoru practice questions are English only", async () => {
  const { kelimeMotoruByLevel } = await import("../lib/daily-practice/kelime-motoru");
  const { setQuestions, idiomQuestions, withReviewTests } = await import("../lib/daily-practice/kelime-motoru/practice");
  for (const sets of Object.values(kelimeMotoruByLevel)) {
    // Words that are spelt the same in both languages ("lira", "pizza") are not Turkish leaks.
    const english = sets.flatMap(set => [...set.words.flatMap(word => [word.word, word.example]), ...(set.idioms ?? []).map(idiom => idiom.example)]).join(" | ").toLocaleLowerCase("en");
    const words = (text: string) => text.toLocaleLowerCase("tr").replace(/[^\p{L}]+/gu, " ").trim();
    const turkish = new Set(sets.flatMap(set => [...set.words.flatMap(word => [word.meaningTr, word.translation]), ...(set.idioms ?? []).flatMap(idiom => [idiom.meaningTr, idiom.translation])]).filter((text): text is string => Boolean(text && text.length > 3 && !english.includes(text.toLocaleLowerCase("en")))).map(words));
    const lessons = withReviewTests<KelimeMotoruLesson>(sets);
    const questions = lessons.flatMap(lesson => lesson.review ? lesson.questions! : [...setQuestions(lesson.words, lesson.id), ...idiomQuestions(lesson.idioms ?? [], lesson.id, sets.flatMap(set => set.idioms ?? []))]);
    for (const question of questions) {
      const text = [question.prompt, question.explanation, ...question.options].join(" | ");
      const padded = ` ${words(text)} `;
      for (const phrase of turkish) assert.ok(!padded.includes(` ${phrase} `), `Turkish “${phrase}” in: ${question.prompt}`);
    }
    for (const set of sets) for (const word of set.words) assert.notEqual(word.meaning, word.meaningTr, `${set.id} ${word.word} has no English definition`);
  }
});
