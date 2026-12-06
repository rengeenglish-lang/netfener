import { test } from "node:test";
import assert from "node:assert/strict";
import { CAMBRIDGE_TESTS, findCambridgeTest } from "@/content/cambridge-tests/registry";
import type { Task } from "@/content/cambridge-tests/types";
import { key, type Answers } from "@/lib/cambridge-marking";
import { cleanAnswers, scoreCambridgePaper } from "@/lib/cambridge-results";
import { buildCambridgeReport, type ResultInput } from "@/lib/cambridge-report";

/** The answer sheet a learner who gets everything right would hand in. */
function perfect(task: Task, p: number, out: Answers) {
  const put = (i: number | string, v: string) => (out[key(p, i)] = v);
  switch (task.kind) {
    case "listen-lines": task.items.forEach((it, i) => put(i, it.answer)); break;
    case "listen-tick": case "listen-match": case "dialogue": case "mcq": case "matching": task.items.forEach((it, i) => put(i, String(it.answer))); break;
    case "listen-colour":
      task.items.forEach((it, i) => { put(i, it.answer); put(`c${i}`, it.colour); });
      (task.writes ?? []).forEach((w, i) => { put(`w${i}`, w.answer); put(`wt${i}`, w.words[0]); });
      break;
    case "picture-yesno": case "scene-yesno": task.items.forEach((it, i) => put(i, it.answer ? "yes" : "no")); break;
    case "spell": case "definitions": task.items.forEach((it, i) => put(i, it.answer)); break;
    case "short-answer": task.items.forEach((it, i) => put(i, it.answers[0])); break;
    case "word-bank": task.answers.forEach((a, i) => put(i, a)); if (task.titleQuestion) put("t", String(task.titleQuestion.answer)); break;
    case "cloze-mc": task.gaps.forEach((g, i) => put(i, String(g.answer))); break;
    case "open-cloze": task.answers.forEach((a, i) => put(i, a[0])); break;
    case "gapped-text": task.answers.forEach((a, i) => put(i, String(a))); break;
    case "writing": break;
  }
}

test("every scored Cambridge paper gives full marks for the right answers and the lowest band for none", () => {
  for (const t of CAMBRIDGE_TESTS) {
    for (const paper of t.papers) {
      const answers: Answers = {};
      paper.parts.forEach((pt, p) => perfect(pt.task, p, answers));
      const best = scoreCambridgePaper(t, paper, answers);
      assert.equal(best.correct, best.total, `${t.id}/${paper.id}: full marks`);
      const none = scoreCambridgePaper(t, paper, {});
      assert.equal(none.correct, 0);
      if (!best.total) continue;
      if (["starters", "movers", "flyers"].includes(t.level)) {
        assert.equal(best.shields, 5, `${t.id}/${paper.id}`);
        assert.equal(none.shields, 1);
      } else {
        assert.equal(best.scaleScore, t.level === "key" ? 150 : 170);
        assert.ok(best.grade?.startsWith("Grade A"));
      }
      assert.equal(best.parts.length, paper.parts.length);
    }
  }
});

test("browser answers are checked before marking", () => {
  assert.deepEqual(cleanAnswers({ "0:1": "A", "2:c3": "red", "4:wt0": "zoo", "1:t": "0" }), { "0:1": "A", "2:c3": "red", "4:wt0": "zoo", "1:t": "0" });
  for (const bad of [null, [], "x", { "__proto__x": "a" }, { "0:1": 5 }, { "a:1": "x" }, { "0:1": "x".repeat(5000) }]) assert.equal(cleanAnswers(bad), null);
});

test("the report groups by level and paper, tracks change over time and finds the weakest part", () => {
  const movers = findCambridgeTest("movers-1")!;
  const day = (n: number) => new Date(Date.UTC(2026, 11, n));
  const row = (id: string, testId: string, paperId: string, shields: number, n: number, parts: ResultInput["parts"]): ResultInput =>
    ({ id, testId, level: "movers", paperId, correct: 10, total: 25, shields, scaleScore: null, grade: null, parts, createdAt: day(n) });
  const listening = (p1: number, p3: number) => [{ title: "Part 1", kind: "listen-lines", correct: p1, total: 5 }, { title: "Part 3", kind: "listen-match", correct: p3, total: 5 }];
  const rows: ResultInput[] = [
    row("a", "movers-1", "listening", 2, 1, listening(2, 1)),
    row("b", "movers-2", "listening", 3, 3, listening(4, 2)),
    row("c", "movers-3", "listening", 4, 5, listening(5, 2)),
    row("d", "movers-1", "reading-writing", 3, 2, [{ title: "Part 1", kind: "definitions", correct: 4, total: 5 }]),
    { id: "k", testId: "key-1", level: "key", paperId: "reading-writing", correct: 20, total: 30, shields: null, scaleScore: 133, grade: "Grade B (A2)", parts: [], createdAt: day(4) },
  ];
  const report = buildCambridgeReport(rows);
  assert.deepEqual(report.map((l) => l.level), ["movers", "key"]);
  const lis = report[0].papers.find((p) => p.paperId === "listening")!;
  assert.equal(lis.measure, "shields");
  assert.deepEqual(lis.attempts.map((a) => a.value), [2, 3, 4]);
  assert.equal(lis.change, 2);
  assert.equal(lis.latest.testNo, 3);
  assert.equal(lis.best.id, "c");
  assert.deepEqual(lis.parts[0], { title: "Part 3", pct: 33 }, "weakest first: Part 3 got 5 of 15");
  assert.equal(report[0].papers.find((p) => p.paperId === "reading-writing")!.paperName, movers.papers.find((p) => p.id === "reading-writing")!.name);
  const key = report[1].papers[0];
  assert.equal(key.measure, "scale");
  assert.deepEqual([key.min, key.max], [100, 150]);
});
