import { test } from "node:test";
import assert from "node:assert/strict";

import { buildPraise, EMPTY_PRAISE_COUNTS, PRAISE_LINES, praiseSummary, totalPraiseItems } from "../lib/encouragement/messages";

test("praise names the student and lists what they finished", () => {
  const counts = { ...EMPTY_PRAISE_COUNTS, wordTests: 4, perfectWordTests: 2, tasks: 1, practiceDays: 2 };
  const praise = buildPraise({ name: "Mutlu Yılmaz", counts, seed: "user-1:2026-12-27" });
  assert.match(praise.title, /Mutlu/);
  assert.match(praise.body, /Mutlu/);
  assert.match(praise.body, /4 kelime seti testi \(2 tanesi tam puan\)/);
  assert.match(praise.body, /1 çalışma planı görevi/);
  assert.match(praise.body, / ve 2 gün İngilizce pratik tamamladın\.$/);
  assert.match(praise.en.body, /In the last 2 days you completed 1 study-plan task, 4 word-set tests \(2 with full marks\) and 2 days of English practice\./);
  assert.doesNotMatch(praise.body + praise.title + praise.en.body + praise.en.title, /\{name\}/);
});

test("without a name the lines still read naturally", () => {
  for (let i = 0; i < 200; i++) {
    const praise = buildPraise({ name: "", counts: { ...EMPTY_PRAISE_COUNTS, tasks: 1 }, seed: `s${i}` });
    const all = praise.title + praise.body + praise.en.title + praise.en.body;
    assert.doesNotMatch(all, /\{name\}|  | ,|^,/);
  }
});

test("the same student and day always get the same line, and lines vary across days", () => {
  const counts = { ...EMPTY_PRAISE_COUNTS, tasks: 1 };
  const a = buildPraise({ name: "Ada", counts, seed: "u:2026-12-01" });
  assert.deepEqual(a, buildPraise({ name: "Ada", counts, seed: "u:2026-12-01" }));
  const bodies = new Set(Array.from({ length: 30 }, (_, i) => buildPraise({ name: "Ada", counts, seed: `u:2026-12-${i}` }).body));
  assert.ok(bodies.size > 5);
  assert.ok(PRAISE_LINES.length >= 15);
});

test("full marks alone are not counted as extra work", () => {
  assert.equal(totalPraiseItems({ ...EMPTY_PRAISE_COUNTS, perfectWordTests: 3 }), 0);
  assert.equal(praiseSummary({ ...EMPTY_PRAISE_COUNTS, mocks: 1 }, "en"), "1 mock exam");
});
