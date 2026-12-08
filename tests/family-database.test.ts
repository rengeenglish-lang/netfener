import { after, test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { db } from "../server/db";
import { addFamilyMember, consumeProfileSwitch, familyOf, issueProfileSwitch, removeFamilyMember } from "../server/services/family.service";
import { getPlanAccess } from "../server/services/plans.service";
import { hasSpeakingClubConsent, setSpeakingClubConsent } from "../server/services/consent.service";
import { isPlaceholderAddress } from "../server/email/send";

const target = new URL(process.env.DATABASE_URL!);
if (!["localhost", "127.0.0.1"].includes(target.hostname) || !target.pathname.endsWith("_test")) throw new Error("Requires an isolated localhost *_test database");

const users: string[] = [];
after(async () => {
  await db.user.deleteMany({ where: { familyOwnerId: { in: users } } });
  await db.user.deleteMany({ where: { id: { in: users } } });
  await db.$disconnect();
});

async function account() {
  const user = await db.user.create({ data: { name: "Veli", email: `family-${randomUUID()}@example.test`, role: "STUDENT" } });
  users.push(user.id);
  return user;
}
const inAYear = () => new Date(Date.now() + 365 * 86_400_000);

test("members need Family / Friends and fill the seats paid for (owner included)", async () => {
  const owner = await account();
  assert.deepEqual(await addFamilyMember(owner.id, "Ali"), { ok: false, message: "Aile üyesi eklemek için Family / Friends gerekir." });
  // Four people paid for: the owner and three members.
  await db.planSubscription.create({ data: { userId: owner.id, tier: "AILE", seats: 4, expiresAt: inAYear() } });
  for (const name of ["Ali", "Ayşe", "Can"]) assert.equal((await addFamilyMember(owner.id, name)).ok, true);
  const fourth = await addFamilyMember(owner.id, "Deniz");
  assert.equal(fourth.ok, false);
  const family = await familyOf(owner.id);
  assert.deepEqual(family?.members.map((m) => m.name), ["Ali", "Ayşe", "Can"]);
  assert.equal(family?.canAdd, false);
  // Buying two more people opens two more places.
  await db.planSubscription.create({ data: { userId: owner.id, tier: "AILE", seats: 2, expiresAt: inAYear() } });
  assert.equal((await familyOf(owner.id))?.slots, 5);

  // A member's own placeholder address is never emailed, and a member cannot add members.
  const member = await db.user.findUniqueOrThrow({ where: { id: family!.members[0].id } });
  assert.ok(isPlaceholderAddress(member.email));
  assert.equal((await addFamilyMember(member.id, "Ece")).ok, false);

  // Members use the owner's Family / Friends: everything Premium has.
  const access = await getPlanAccess({ id: member.id, role: "STUDENT" });
  assert.ok(access.can("UNLIMITED_MOCK_EXAMS") && access.can("PRACTICE_QUESTIONS"));

  assert.ok(await removeFamilyMember(owner.id, member.id));
  assert.equal((await familyOf(owner.id))?.members.length, 2);
});

test("switching profiles uses a one-time token, and only inside the family", async () => {
  const owner = await account();
  const other = await account();
  await db.planSubscription.create({ data: { userId: owner.id, tier: "AILE", seats: 2, expiresAt: inAYear() } });
  const added = await addFamilyMember(owner.id, "Ali");
  assert.ok(added.ok);
  const memberId = added.ok ? added.memberId : "";

  const token = await issueProfileSwitch(owner.id, memberId);
  assert.ok(token);
  assert.equal((await consumeProfileSwitch(token))?.id, memberId);
  assert.equal(await consumeProfileSwitch(token), null, "a token works once");
  assert.equal(await issueProfileSwitch(other.id, memberId), null, "another account cannot enter the member");

  const back = await issueProfileSwitch(memberId, owner.id);
  assert.equal((await consumeProfileSwitch(back))?.id, owner.id, "the member can go back to the owner");
});

test("Speaking Club consent is logged and can be withdrawn", async () => {
  const user = await account();
  assert.equal(await hasSpeakingClubConsent(user.id), false);
  await setSpeakingClubConsent(user.id, true);
  assert.equal(await hasSpeakingClubConsent(user.id), true);
  await setSpeakingClubConsent(user.id, false);
  assert.equal(await hasSpeakingClubConsent(user.id), false);
  assert.equal(await db.consentLog.count({ where: { userId: user.id, kind: "SPEAKING_CLUB_MEDIA" } }), 2);
});
