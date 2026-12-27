import { after, test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { db } from "../server/db";
import { PUSH_MAX_FAILURES, PUSH_SKIPPED_KEEP_DAYS, prunePushSubscriptions, pushFailureAction, pushToUser, replacePushSubscription, savePushSubscription } from "../server/push/web-push";

const target = new URL(process.env.DATABASE_URL!);
if (!["localhost", "127.0.0.1"].includes(target.hostname) || !target.pathname.endsWith("_test")) throw new Error("Requires an isolated localhost *_test database");

const made: string[] = [];
after(async () => {
  await db.user.deleteMany({ where: { id: { in: made } } });
  await db.$disconnect();
});
const keys = { p256dh: "p".repeat(40), auth: "a".repeat(16) };
const endpoint = () => `https://push.example.test/${randomUUID()}`;

test("what a failed send means for the phone", () => {
  assert.equal(pushFailureAction(410), "delete");
  assert.equal(pushFailureAction(404), "delete");
  assert.equal(pushFailureAction(403), "ignore", "our keys, not the phone");
  assert.equal(pushFailureAction(413), "ignore", "our message size, not the phone");
  for (const s of [400, 429, 500, 503, undefined]) assert.equal(pushFailureAction(s), "count", String(s));
});

test("phones that keep failing are skipped, then removed; turning on again resets them", async () => {
  const user = await db.user.create({ data: { name: "Push", email: `push-${randomUUID().slice(0, 6)}@example.test` } });
  made.push(user.id);
  const old = new Date(Date.now() - (PUSH_SKIPPED_KEEP_DAYS + 1) * 86400000);
  const skipped = await db.pushSubscription.create({ data: { userId: user.id, endpoint: endpoint(), ...keys, failureCount: PUSH_MAX_FAILURES, lastFailureAt: old } });
  const recent = await db.pushSubscription.create({ data: { userId: user.id, endpoint: endpoint(), ...keys, failureCount: PUSH_MAX_FAILURES, lastFailureAt: new Date() } });
  const flaky = await db.pushSubscription.create({ data: { userId: user.id, endpoint: endpoint(), ...keys, failureCount: PUSH_MAX_FAILURES - 1, lastFailureAt: old } });

  // Only skipped phones exist for this user once the flaky one is skipped too: nothing is sent.
  await db.pushSubscription.update({ where: { id: flaky.id }, data: { failureCount: PUSH_MAX_FAILURES } });
  assert.equal(await pushToUser(user.id, { title: "x" }), 0);

  assert.ok((await prunePushSubscriptions()) >= 2);
  const left = await db.pushSubscription.findMany({ where: { userId: user.id }, select: { id: true } });
  assert.deepEqual(left.map((r) => r.id), [recent.id], "skipped two weeks ago → removed; skipped today → kept for now");
  assert.equal(skipped.id !== recent.id, true);

  // Turning notifications on again on that phone makes it count again.
  await savePushSubscription(user.id, { endpoint: recent.endpoint, keys }, null);
  const back = await db.pushSubscription.findUniqueOrThrow({ where: { id: recent.id } });
  assert.deepEqual([back.failureCount, back.lastFailureAt], [0, null]);
});

test("a renewed subscription replaces the old one only when the old endpoint is known", async () => {
  const user = await db.user.create({ data: { name: "Renew", email: `renew-${randomUUID().slice(0, 6)}@example.test` } });
  made.push(user.id);
  const first = await db.pushSubscription.create({ data: { userId: user.id, endpoint: endpoint(), ...keys, failureCount: 2 } });
  const fresh = endpoint();
  assert.equal(await replacePushSubscription(endpoint(), { endpoint: fresh, keys }), false);
  assert.equal(await replacePushSubscription(first.endpoint, { endpoint: fresh, keys }), true);
  const row = await db.pushSubscription.findUniqueOrThrow({ where: { id: first.id } });
  assert.deepEqual([row.endpoint, row.userId, row.failureCount], [fresh, user.id, 0]);
});
