import { after, test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { db } from "../server/db";
import { saveTest } from "../server/services/saved-tests.service";
import { saveCambridgeResult } from "../server/services/cambridge-results.service";
import { kidsOverview } from "../server/services/kids.service";

const target = new URL(process.env.DATABASE_URL!);
if (!["localhost", "127.0.0.1"].includes(target.hostname) || !target.pathname.endsWith("_test")) throw new Error("Requires an isolated localhost *_test database");

const users: string[] = [];
after(async () => {
  await db.user.deleteMany({ where: { id: { in: users } } });
  await db.$disconnect();
});

test("an added level set brings all its tests to Çocuk Alanı, with progress and the next test to play", async () => {
  const user = await db.user.create({ data: { name: "Kids Set", email: `kids-${randomUUID()}@example.test`, role: "STUDENT" } });
  users.push(user.id);
  await saveTest(user.id, "cambridge:movers");
  await saveTest(user.id, "cambridge:key");
  await saveCambridgeResult(user.id, "movers-1", "listening", { "2:0": "0" });

  const kid = await kidsOverview(user.id);
  assert.deepEqual(kid.sets.map((s) => s.level).sort(), ["key", "movers"], "every Cambridge set is shown");
  const movers = kid.sets.find((s) => s.level === "movers")!;
  assert.equal(movers.tests.length, 25);
  assert.deepEqual(movers.tests.slice(0, 3).map((t) => t.no), [1, 2, 3]);
  assert.equal(movers.done, 1);
  assert.equal(movers.tests[0].bestShields, 1);
  assert.equal(kid.continueTo.href, "/cambridge/testler/movers-2", "continue with the first unfinished test");
  assert.equal(kid.sessions, 1);
  await saveCambridgeResult(user.id, "key-2", "reading-writing", {});
  const again = await kidsOverview(user.id);
  const key = again.sets.find((s) => s.level === "key")!;
  assert.equal(key.tests.find((t) => t.no === 2)!.bestScore, 100, "Key shows its scale score");
  assert.equal(key.done, 1);
  assert.equal(again.totalShields, 1, "shields come from young learners' papers only");
});
