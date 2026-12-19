import { after, test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { db } from "../server/db";
import { claimTourAutoStart, stopTourAutoStart, tourAutoStart } from "../server/services/ap-tour.service";
import { AP_TOUR_VISIT_GAP_MS } from "../lib/ap-tour";

const ids: string[] = [];
after(async () => {
  await db.user.deleteMany({ where: { id: { in: ids } } });
  await db.$disconnect();
});
const user = async () => {
  const u = await db.user.create({ data: { name: "tour test", email: `tour-${randomUUID()}@example.test`, role: "STUDENT" } });
  ids.push(u.id);
  return u;
};

test("three automatic openings, a visit apart; two tabs at once count once", async () => {
  const u = await user();
  let t = new Date("2026-12-19T09:00:00Z");
  const later = () => (t = new Date(t.getTime() + AP_TOUR_VISIT_GAP_MS + 1000));
  assert.equal(await tourAutoStart(u.id, t), true);
  const [a, b] = await Promise.all([claimTourAutoStart(u.id, t), claimTourAutoStart(u.id, t)]);
  assert.equal([a, b].filter(Boolean).length, 1, "only one tab opens it");
  assert.equal(await claimTourAutoStart(u.id, new Date(t.getTime() + 60_000)), false, "a refresh is the same visit");
  assert.equal(await claimTourAutoStart(u.id, later()), true);
  assert.equal(await claimTourAutoStart(u.id, later()), true);
  assert.equal(await claimTourAutoStart(u.id, later()), false, "a fourth visit: by hand only");
  assert.equal(await tourAutoStart(u.id, later()), false);
  assert.equal((await db.user.findUniqueOrThrow({ where: { id: u.id } })).apTourAutoCount, 3);
});

test("'don't open it by itself again' stops it at once", async () => {
  const u = await user();
  await stopTourAutoStart(u.id);
  assert.equal(await tourAutoStart(u.id), false);
  assert.equal(await claimTourAutoStart(u.id), false);
});
