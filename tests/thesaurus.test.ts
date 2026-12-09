import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { normaliseThesaurusQuery, wordNetShard } from "../lib/thesaurus/text";

test("thesaurus query normalization and sharding are stable", () => {
  assert.equal(normaliseThesaurusQuery("  Well-Known  "), "well known");
  assert.equal(wordNetShard("happy"), "ha");
  assert.equal(wordNetShard("a"), "a_");
});

test("WordNet index contains broad synonym, antonym, and definition data", () => {
  const root = path.join(process.cwd(), "data", "wordnet");
  const meta = JSON.parse(fs.readFileSync(path.join(root, "meta.json"), "utf8"));
  assert.ok(meta.headwords > 140_000, `${meta.headwords} headwords`);
  assert.ok(meta.senses > 190_000, `${meta.senses} senses`);
  const happy = JSON.parse(fs.readFileSync(path.join(root, "ha.json"), "utf8")).happy;
  assert.ok(happy.some((sense: { d: string }) => sense.d.length > 0));
  assert.ok(happy.some((sense: { s: string[] }) => sense.s.length > 0));
  assert.ok(happy.some((sense: { a?: string[] }) => sense.a?.length));
});

const entry = (word: string) =>
  JSON.parse(fs.readFileSync(path.join(process.cwd(), "data", "wordnet", `${wordNetShard(word)}.json`), "utf8"))[word] as { p: string; d: string; s: string[]; a?: string[] }[];

test("senses come most common first, with the word's usual part of speech first", () => {
  assert.match(entry("happy")[0].d, /joy or pleasure/);
  assert.equal(entry("go")[0].p, "verb");
  assert.equal(entry("better")[0].p, "adjective");
  assert.match(entry("improve")[0].d, /make better/);
});

test("adjective synonyms include WordNet's similar words, and satellites get their head's antonym", () => {
  const happy = entry("happy")[0];
  for (const word of ["glad", "cheerful", "content"]) assert.ok(happy.s.includes(word), `happy: ${happy.s.join(", ")}`);
  assert.deepEqual(happy.a, ["unhappy"]);
  const important = entry("important")[0];
  for (const word of ["significant", "essential"]) assert.ok(important.s.includes(word), `important: ${important.s.join(", ")}`);
  const difficult = entry("difficult")[0];
  assert.ok(difficult.s.includes("challenging") && difficult.a?.includes("easy"));
  assert.ok(entry("crucial").some((sense) => sense.s.includes("important")));
  for (const word of ["happy", "important", "big"]) assert.ok(entry(word).every((sense) => !sense.s.includes(word)), `${word} lists itself`);
});

test("satellite adjective senses inherit their head's antonyms", () => {
  const crucial = entry("crucial");
  assert.ok(crucial.some((sense) => sense.a?.includes("unimportant")), "crucial has no 'unimportant' antonym");
});
