import { test } from "node:test";
import assert from "node:assert/strict";
import { calculate, clipToWords, formatClock, parseCsv, parseSections, questionsFromCsv, scoreChoice, wordCount } from "@/lib/ap";

test("the calculator reads arithmetic and functions, never code", () => {
  assert.equal(calculate("2+3*4"), 14);
  assert.equal(calculate("(2+3)*4"), 20);
  assert.equal(calculate("2^3^2"), 512);
  assert.equal(calculate("-2^2"), -4);
  assert.equal(calculate("sqrt(16)+abs(-3)"), 7);
  assert.equal(calculate("10 ÷ 4 × 2"), 5);
  assert.equal(calculate("log(1000)"), 3);
  assert.equal(calculate("1/0"), null);
  assert.equal(calculate("alert(1)"), null);
  assert.equal(calculate("2+"), null);
});

test("word limits and MCQ scoring", () => {
  assert.equal(wordCount("  one two\nthree "), 3);
  assert.equal(clipToWords("one  two three", 2), "one  two");
  assert.equal(clipToWords("one two", null), "one two");
  assert.equal(scoreChoice("c", "C", 2), 2);
  assert.equal(scoreChoice("B", "C", 2), 0);
  assert.equal(scoreChoice(null, "C", 2), 0);
});

test("sections and CSV parsing", () => {
  assert.deepEqual(parseSections([{ title: " A ", minutes: "15" }, { title: "", minutes: 5 }, null]), [{ title: "A", directions: "", minutes: 15 }]);
  assert.deepEqual(parseCsv('a,"b,c","d ""e"""\r\n\n1,2,3'), [["a", "b,c", 'd "e"'], ["1", "2", "3"]]);
  const { questions, errors } = questionsFromCsv("section,type,prompt,choiceA,choiceB,answer\n1,MCQ,Q,x,y,C\n1,FRQ,W,,,\n", 1);
  assert.match(errors[0], /Line 2/);
  assert.equal(questions.length, 1);
  assert.equal(formatClock(65_000), "1:05");
  assert.equal(formatClock(3_725_000), "1:02:05");
});

test("highlights merge when they touch and split text into runs", async () => {
  const { addHighlight, highlightRuns } = await import("@/lib/ap");
  let list = addHighlight([], { start: 0, end: 5 });
  list = addHighlight(list, { start: 10, end: 15, note: "b" });
  list = addHighlight(list, { start: 4, end: 11, note: "a" });
  assert.deepEqual(list, [{ start: 0, end: 15, note: "b\na" }]);
  assert.deepEqual(highlightRuns("Hello brave new world", [{ start: 6, end: 11 }]), [
    { text: "Hello ", highlight: null },
    { text: "brave", highlight: 0 },
    { text: " new world", highlight: null },
  ]);
});

test("the calculator takes x and implicit multiplication for graphing", () => {
  assert.equal(calculate("2x+1", { x: 3 }), 7);
  assert.equal(calculate("3(x+1)", { x: 1 }), 6);
  assert.equal(calculate("x^2", { x: -3 }), 9);
  assert.equal(calculate("2pi"), Math.round(2 * Math.PI * 1e10) / 1e10);
  assert.equal(calculate("x sin(x)", { x: 0 }), 0);
  assert.equal(calculate("x+1"), null, "x needs a value");
  assert.equal(calculate("1e3"), 1000);
});
