import { test } from "node:test";
import assert from "node:assert/strict";
import { vocabularyLessons } from "../lib/daily-practice/curriculum";
import { wordPowerByLevel } from "../lib/daily-practice/word-power";
import { ENRICHMENT_MODULES, IDIOM_MODULE, PHRASAL_MODULE, WORD_POWER_MODULE } from "../lib/daily-practice/word-power/modules";
import { setQuestions } from "../lib/daily-practice/kelime-motoru/practice";

const norm = (s: string) => s.toLowerCase().replace(/^(to|be|a|an|the) /, "").replace(/someone's |someone |something /g, "").replace(/[,.]/g, "").trim();

test("every level gets phrasal verbs, idioms and extra words, all reachable from the vocabulary page", () => {
  for (const [level, lessons] of Object.entries(wordPowerByLevel)) {
    const count = (module: string) => lessons.filter((l) => l.module === module).reduce((n, l) => n + l.words.length, 0);
    assert.ok(count(PHRASAL_MODULE) >= 32, `${level} phrasal verbs`);
    assert.ok(count(IDIOM_MODULE) >= 32, `${level} idioms`);
    assert.ok(count(WORD_POWER_MODULE) >= 24, `${level} words`);
    const ids = new Set(vocabularyLessons[level as keyof typeof vocabularyLessons].map((l) => l.id));
    for (const l of lessons) assert.ok(ids.has(l.id), `${l.id} is in the ${level} vocabulary list`);
  }
});

test("each entry is complete: English meaning, an example and a Turkish meaning", () => {
  for (const lessons of Object.values(wordPowerByLevel)) for (const l of lessons) {
    assert.ok(ENRICHMENT_MODULES.includes(l.module!) && l.canDo && l.task, l.id);
    assert.equal(l.words.length, 8, l.id);
    for (const w of l.words) {
      assert.ok(w.word && w.meaning.length > 8 && w.example.length > 10 && w.meaningTr && w.pos, `${l.id}: ${w.word}`);
      assert.ok(/[.!?…]$/.test(w.example), `${w.word}: example ends like a sentence`);
    }
  }
});

test("nothing repeats: not within the new topics, and not anything taught elsewhere in English practice", () => {
  const ours = new Set(Object.values(wordPowerByLevel).flat().map((l) => l.id));
  const elsewhere = new Map<string, string>();
  for (const lessons of Object.values(vocabularyLessons)) for (const l of lessons as { id: string; words: { word: string }[]; idioms?: { idiom: string }[] }[]) {
    if (ours.has(l.id)) continue;
    l.words.forEach((w) => elsewhere.set(norm(w.word), l.id));
    (l.idioms ?? []).forEach((i) => elsewhere.set(norm(i.idiom), l.id));
  }
  const seen = new Map<string, string>();
  const lessonIds = new Set<string>();
  for (const lessons of Object.values(wordPowerByLevel)) for (const l of lessons) {
    assert.ok(!lessonIds.has(l.id), `duplicate lesson id ${l.id}`); lessonIds.add(l.id);
    for (const w of l.words) {
      const key = norm(w.word);
      assert.ok(!elsewhere.has(key), `${w.word} (${l.id}) is already taught in ${elsewhere.get(key)}`);
      assert.ok(!seen.has(key), `${w.word} appears in ${l.id} and ${seen.get(key)}`);
      seen.set(key, l.id);
    }
  }
});

test("every word gets a practice question", () => {
  for (const lessons of Object.values(wordPowerByLevel)) for (const l of lessons) assert.equal(setQuestions(l.words, l.id).length, l.words.length, l.id);
});
