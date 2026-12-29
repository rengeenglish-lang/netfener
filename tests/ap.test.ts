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

test("device check: ticks on a good computer, notes on a phone, a cross without storage", async () => {
  const { deviceChecks, deviceVerdict, osName } = await import("@/lib/ap");
  const laptop = { userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64)", platform: "Windows", mobile: false, modernBrowser: true, memoryGb: 8, storageFreeMb: 2000, storageWorks: true, cookies: true, screen: { width: 1920, height: 1080 }, online: true, latencyMs: 120, clockSkewMs: 500 };
  assert.equal(deviceVerdict(deviceChecks(laptop)).tone, "ok");
  assert.ok(deviceChecks(laptop).every((c) => c.status === "ok"));
  const phone = { ...laptop, userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) Mobile", platform: "", mobile: true, screen: { width: 390, height: 844 } };
  assert.equal(osName(phone), "iPhone (iOS)");
  assert.equal(deviceVerdict(deviceChecks(phone)).tone, "warn");
  assert.equal(deviceVerdict(deviceChecks({ ...laptop, storageWorks: false })).tone, "fail");
  assert.equal(deviceChecks({ ...laptop, memoryGb: null }).find((c) => c.id === "memory")?.status, "ok", "unreported memory is not a problem");
});

test("rich text: code, bold, italic, super/subscript; highlights count shown text", async () => {
  const { parseRich, plainText, richRuns } = await import("@/lib/ap");
  assert.deepEqual(parseRich("ID `1001 0011` is **bold**, x^{2} and H_{2}O"), [
    { text: "ID " }, { text: "1001 0011", code: true }, { text: " is " }, { text: "bold", bold: true }, { text: ", x" }, { text: "2", sup: true }, { text: " and H" }, { text: "2", sub: true }, { text: "O" },
  ]);
  assert.equal(plainText("a `b` c"), "a b c");
  const runs = richRuns(parseRich("ab `cd` ef"), [{ start: 1, end: 4 }]);
  assert.deepEqual(runs.map((r) => [r.text, r.highlight, Boolean(r.code)]), [["a", null, false], ["b ", 0, false], ["c", 0, true], ["d", null, true], [" ef", null, false]]);
});

test("rich text: code blocks keep their lines", async () => {
  const { parseRich, plainText } = await import("@/lib/ap");
  assert.deepEqual(parseRich("Run this:\n```\nx ← 5\n    DISPLAY(x)\n```\nWhat shows?"), [{ text: "Run this:\n" }, { text: "x ← 5\n    DISPLAY(x)", block: true }, { text: "\nWhat shows?" }]);
  assert.equal(plainText("a ```b``` c"), "a b c");
});

test("a CSV alone gives the mock its sections", async () => {
  const { sectionsFromCsv, titleFromFileName, CSV_TEMPLATE } = await import("@/lib/ap");
  const csv = "section,type,prompt,choiceA,choiceB,sectionTitle,sectionMinutes\n1,MCQ,Q1,x,y,,\n1,MCQ,Q2,x,y,,\n2,FRQ,W,,,Essays,50\n";
  const { sections, errors } = sectionsFromCsv(csv);
  assert.deepEqual(errors, []);
  assert.deepEqual(sections, [
    { title: "Section I: Multiple choice", directions: "", minutes: 5 },
    { title: "Essays", directions: "", minutes: 50 },
  ]);
  assert.match(sectionsFromCsv("section,type,prompt\n1,MCQ,a\n3,FRQ,b\n").errors[0], /Section 2 has no questions/);
  assert.match(sectionsFromCsv("section,type,prompt,sectionMinutes\n1,FRQ,a,0\n").errors[0], /Line 2/);
  assert.match(sectionsFromCsv("type,prompt\nMCQ,a\n").errors[0], /"section"/);
  const template = sectionsFromCsv(CSV_TEMPLATE);
  assert.deepEqual(template.errors, []);
  assert.equal(template.sections.length, 2);
  assert.deepEqual(questionsFromCsv(CSV_TEMPLATE, 2).errors, []);
  assert.equal(titleFromFileName("unit-3_practice.csv"), "unit 3 practice");
});

test("results summary and filters", async () => {
  const { resultStats, apResultsQuery, apDayBound } = await import("@/lib/ap");
  assert.deepEqual(resultStats([80, 60, null, 70]), { count: 3, average: 70, high: 80, low: 60 });
  assert.deepEqual(resultStats([]), { count: 0, average: null, high: null, low: null });
  assert.equal(apDayBound("2026-12-01")?.toISOString(), "2026-11-30T21:00:00.000Z");
  assert.equal(apDayBound("not-a-date"), undefined);
  assert.deepEqual(apResultsQuery({ mock: "", subject: "s1" }), { mockId: undefined, subjectId: "s1", from: undefined, to: undefined });
});

test("LaTeX formulas are kept whole: typeset, highlighted as one piece and read aloud in words", async () => {
  const { parseRich, plainText, richRuns, spokenText } = await import("@/lib/ap");
  const src = String.raw`If $f(x) = \frac{x-4}{\sqrt{x}-2}$, then $\lim_{x \to 4} f(x)$ is? It costs $5 and $10. $$x^2$$ \(a\) \[b\] \`$y$\``;
  const segs = parseRich(src);
  assert.deepEqual(segs.filter((s) => s.math), [
    { text: String.raw`f(x) = \frac{x-4}{\sqrt{x}-2}`, math: true },
    { text: String.raw`\lim_{x \to 4} f(x)`, math: true },
    { text: "x^2", math: true, display: true },
    { text: "a", math: true },
    { text: "b", math: true, display: true },
  ]);
  // Prices stay plain text; a subscript inside a formula is not turned into <sub>.
  assert.ok(plainText(src).includes("It costs $5 and $10."));
  assert.ok(!segs.some((s) => s.sub));
  // A highlight touching a formula covers the whole formula, never half of it.
  const runs = richRuns(parseRich("ab $xyz$ cd"), [{ start: 4, end: 7 }]);
  assert.deepEqual(runs.map((r) => [r.text, r.highlight]), [["ab ", null], ["xyz", 0], [" ", 0], ["cd", null]]);
  assert.equal(spokenText(String.raw`Find $\lim_{x \to 4} \frac{x^2-16}{x-4}$.`), "Find the limit as x approaches 4 of (x squared -16) over (x-4) .");
});

test("tables: | rows | become a table (header from a |---| line), counted whole for highlights", async () => {
  const { parseRich, plainText, spokenText } = await import("@/lib/ap");
  const src = "The table gives values of f.\n| $x$ | $f(x)$ |\n|---|---|\n| 0.9 | 6.80 |\n| 1.1 | 7.20 |\nWhich is true?";
  const segs = parseRich(src);
  const table = segs.find((s) => s.table)!;
  assert.deepEqual(table.table, { head: ["$x$", "$f(x)$"], rows: [["0.9", "6.80"], ["1.1", "7.20"]] });
  assert.equal(segs[0].text, "The table gives values of f.\n");
  assert.equal(segs.at(-1)!.text, "Which is true?");
  assert.ok(plainText(src).includes("0.9, 6.80"));
  assert.ok(spokenText(src).includes("x, f(x). 0.9, 6.80. 1.1, 7.20"));
  // A single |x| line or an absolute value is not a table.
  assert.ok(!parseRich("Find $|x-2|$ when\n|x| < 3").some((s) => s.table));
});

test("tables typed in the editor (Windows line ends) still become tables", async () => {
  const { parseRich } = await import("@/lib/ap");
  assert.ok(parseRich("Values:\r\n| x | f(x) |\r\n|---|---|\r\n| 1 | 2 |").some((s) => s.table));
});
