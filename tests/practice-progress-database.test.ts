import { test, after } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { db } from "../server/db";
import { listPracticeProgress, practiceSummary, savePracticeProgress, PRACTICE_XP_DAILY_CAP } from "../server/services/practice-progress.service";
import { weeklyLeaderboard } from "../server/services/engagement.service";
import { dayKey } from "../lib/engagement";

const url = new URL(process.env.DATABASE_URL!);
if (!["127.0.0.1", "localhost"].includes(url.hostname) || !url.pathname.endsWith("_test")) throw new Error("Requires isolated local *_test database");
after(async () => db.$disconnect());

test("practice progress follows the account and earns capped XP that counts for the streak and leaderboard", async () => {
  const student = await db.user.create({ data: { name: "Pratik Öğrenci", email: `p${randomUUID()}@example.test` } });
  const now = new Date();

  const first = await savePracticeProgress(student.id, [{ key: "grammar:A2:past-simple", value: [0, 2, 1] }, { key: `${dayKey(now)}:A2`, value: { read: true, answers: [], speaking: [] } }], now);
  assert.equal(first.saved.length, 2);
  assert.equal(first.xp, 10);

  // The same values again: nothing changes, no XP.
  const again = await savePracticeProgress(student.id, [{ key: "grammar:A2:past-simple", value: [0, 2, 1] }], now);
  assert.equal(again.saved.length, 0);
  assert.equal(again.xp, 0);

  // Drafts being typed are saved but don't earn XP.
  const draft = await savePracticeProgress(student.id, [{ key: "writing:A2:starter", value: "Dear Sam," }], now);
  assert.equal(draft.saved.length, 1);
  assert.equal(draft.xp, 0);

  const items = await listPracticeProgress(student.id);
  assert.deepEqual(items.find((i) => i.key === "grammar:A2:past-simple")?.value, [0, 2, 1]);

  // Daily cap.
  for (let n = 0; n < 5; n++) await savePracticeProgress(student.id, Array.from({ length: 20 }, (_, i) => ({ key: `vocabulary:B1:t${n}-${i}`, value: [i] })), now);
  const summary = await practiceSummary(student.id, now);
  assert.equal(summary.todayXp, PRACTICE_XP_DAILY_CAP);
  assert.equal(summary.streak, 1);

  const board = await weeklyLeaderboard(now);
  assert.equal(board.find((r) => r.userId === student.id)?.points, PRACTICE_XP_DAILY_CAP);

  await assert.rejects(savePracticeProgress(student.id, [{ key: "../etc/passwd", value: 1 }], now));
  await assert.rejects(savePracticeProgress(student.id, [{ key: "big", value: "x".repeat(20000) }], now), /büyük/);
  await assert.rejects(savePracticeProgress(student.id, [], now));
});
