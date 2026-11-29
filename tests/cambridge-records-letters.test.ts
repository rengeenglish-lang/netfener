import { test } from "node:test";
import assert from "node:assert/strict";
import { availableLetters, placeLetter, shuffledLetters } from "../lib/cambridge/letters";
import { prepareAttempt } from "../lib/cambridge/attempts";
import { CAMBRIDGE_TESTS } from "../content/cambridge-tests/registry";
import { scorePaper } from "../lib/cambridge/scoring";

const attemptKey = "1a37fe8d-6210-4918-8cae-c2083a56dc41";
test("spelling tiles never leak the completed word and preserve every repeated letter", () => {
  for (const test of CAMBRIDGE_TESTS) for (const paper of test.papers) for (const part of paper.parts) {
    if (part.task.kind !== "spell") continue;
    for (const item of part.task.items) {
      const tiles = shuffledLetters(item.answer, test.id);
      assert.deepEqual([...tiles].sort(), [...item.answer].sort());
      assert.notEqual(tiles.join(""), item.answer);
      let value = "";
      for (let i = 0; i < item.answer.length; i++) {
        const free = availableLetters(tiles, value);
        const bank = tiles.findIndex((letter, k) => letter === item.answer[i] && free[k]);
        value = placeLetter(tiles, value, { bank }, i);
      }
      assert.equal(value, item.answer);
      assert.ok(availableLetters(tiles, value).every(v => !v));
    }
  }
});
test("moving, replacing and returning duplicate tiles preserves inventory", () => {
  const letters = ["o", "b", "o", "k"];
  assert.deepEqual(availableLetters(letters, "oo"), [false, true, false, true]);
  assert.equal(placeLetter(letters, "oo", { bank: 0 }, 2), "oo");
  assert.equal(placeLetter(letters, "book", { slot: 0 }, 3), "koob");
  assert.equal(placeLetter(letters, "oo", { bank: 1 }, 0), "bo");
  assert.deepEqual(availableLetters(letters, "b ok"), [false, false, true, false]);
  assert.equal(placeLetter(letters, "", { bank: 1 }, 99), "");
});
test("server scoring ignores forged scores and retains submitted work", () => {
  const record = prepareAttempt({ testId: "starters-25", paperId: "reading-writing", attemptKey, answers: { "2:0": "giraffe" }, correct: 999, userId: "someone-else" });
  assert.equal(record.correct, 1); assert.equal(record.total, 25);
  assert.equal(record.result.parts[2].marks[0].given, "giraffe");
  assert.equal("userId" in record, false);
});
test("invalid test, missing paper and oversized submissions are rejected", () => {
  for (const input of [
    { testId: "missing", paperId: "reading-writing", attemptKey, answers: {} },
    { testId: "starters-25", paperId: "listening", attemptKey, answers: {} },
    { testId: "starters-1", paperId: "listening", attemptKey, answers: { "0:0": "a".repeat(15001) } },
    { testId: "starters-1", paperId: "listening", attemptKey: "bad", answers: {} },
  ]) assert.throws(() => prepareAttempt(input));
});
test("writing is saved verbatim and never auto-scored", () => {
  const paper = CAMBRIDGE_TESTS.find(t => t.id === "preliminary-1")!.papers.find(p => p.id === "writing")!;
  const result = scorePaper(paper, { "0:w": "My own answer.\nAnother paragraph." }, "test");
  assert.equal(result.total, 0); assert.equal(result.correct, 0);
  assert.equal(result.parts[0].writing, "My own answer.\nAnother paragraph.");
});
test("malformed choice indices do not crash or gain marks", () => {
  const record = prepareAttempt({ testId: "starters-1", paperId: "listening", attemptKey, answers: { "2:0": "999" } });
  assert.equal(record.correct, 0);
});
