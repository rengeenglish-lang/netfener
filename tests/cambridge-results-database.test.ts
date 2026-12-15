import { after, test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { db } from "../server/db";
import { listCambridgeResults, saveCambridgeResult } from "../server/services/cambridge-results.service";

const target = new URL(process.env.DATABASE_URL!);
if (!["localhost", "127.0.0.1"].includes(target.hostname) || !target.pathname.endsWith("_test")) throw new Error("Requires an isolated localhost *_test database");

const users: string[] = [];
after(async () => {
  await db.user.deleteMany({ where: { id: { in: users } } });
  await db.$disconnect();
});

test("finished papers are marked on the server and listed oldest first; writing-only papers are not stored", async () => {
  const user = await db.user.create({ data: { name: "Cambridge Raporu", email: `cambridge-${randomUUID()}@example.test`, role: "STUDENT" } });
  users.push(user.id);
  await db.savedTest.createMany({ data: ["starters", "key", "preliminary"].map((level) => ({ userId: user.id, ref: `cambridge:${level}` })) });
  // Starters 1 Listening Part 3: the first picture question's answer is A (index 0).
  const first = await saveCambridgeResult(user.id, "starters-1", "listening", { "2:0": "0" });
  assert.ok(first);
  assert.equal(first.total, 20);
  assert.equal(first.correct, 1);
  assert.equal(first.shields, 1);
  const second = await saveCambridgeResult(user.id, "key-2", "reading-writing", {});
  assert.equal(second?.scaleScore, 100);
  assert.equal(await saveCambridgeResult(user.id, "preliminary-1", "writing", {}), null);
  await assert.rejects(saveCambridgeResult(user.id, "starters-1", "speaking", {}));
  await assert.rejects(saveCambridgeResult(user.id, "nope-1", "listening", {}));
  const rows = await listCambridgeResults(user.id);
  assert.deepEqual(rows.map((r) => r.testId), ["starters-1", "key-2"]);
  assert.equal(rows[0].parts.length, 4);
  assert.equal(rows[0].parts[2].correct, 1);
});

test("unadded levels and legacy single-test bookmarks cannot submit Cambridge results", async () => {
  const user = await db.user.create({ data: { name: "Locked Cambridge", email: `cambridge-locked-${randomUUID()}@example.test`, role: "STUDENT" } });
  users.push(user.id);
  await assert.rejects(saveCambridgeResult(user.id, "starters-1", "listening", {}), /bütün testlerini/);
  await db.savedTest.create({ data: { userId: user.id, ref: "cambridge:starters-1" } });
  await assert.rejects(saveCambridgeResult(user.id, "starters-1", "listening", {}), /bütün testlerini/);
  await db.savedTest.create({ data: { userId: user.id, ref: "cambridge:starters" } });
  assert.ok(await saveCambridgeResult(user.id, "starters-1", "listening", {}));
  await assert.rejects(saveCambridgeResult(user.id, "movers-1", "listening", {}), /bütün testlerini/);
  assert.equal((await listCambridgeResults(user.id)).length, 1, "blocked submissions do not create records");
});
