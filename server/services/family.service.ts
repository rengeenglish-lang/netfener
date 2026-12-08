import "server-only";
import { randomUUID } from "node:crypto";
import { db } from "@/server/db";
import { hashToken, isTokenShaped, newToken } from "@/lib/auth/tokens";
import { canSwitchProfile, cleanMemberName, familyRootId, memberSlots } from "@/lib/family";
import { familySeats, getFamilyPlan } from "@/server/services/plans.service";

const SWITCH_TTL_MS = 60_000;
const profileSelect = { id: true, name: true, familyOwnerId: true, isActive: true, createdAt: true } as const;

/** The whole family around a profile: the owner, their members (oldest first) and who is looking. */
export async function familyOf(userId: string) {
  const me = await db.user.findUnique({ where: { id: userId }, select: profileSelect });
  if (!me) return null;
  const ownerId = familyRootId(me);
  const [owner, members, plan, seats] = await Promise.all([
    db.user.findUnique({ where: { id: ownerId }, select: profileSelect }),
    db.user.findMany({ where: { familyOwnerId: ownerId, isActive: true }, select: profileSelect, orderBy: { createdAt: "asc" } }),
    getFamilyPlan(ownerId),
    familySeats(ownerId),
  ]);
  if (!owner) return null;
  const slots = memberSlots(seats);
  return { me, owner, members, isOwner: me.id === owner.id, plan, seats, slots, canAdd: Boolean(plan) && members.length < slots };
}

export type AddMemberResult = { ok: true; memberId: string } | { ok: false; message: string };

/** "Aile üyesi ekle": a member profile with its own dashboard, one per extra person paid for on Family / Friends. */
export async function addFamilyMember(ownerId: string, rawName: unknown): Promise<AddMemberResult> {
  const name = cleanMemberName(rawName);
  if (name.length < 2) return { ok: false, message: "Aile üyesinin adını yaz." };
  const owner = await db.user.findUnique({ where: { id: ownerId }, select: { familyOwnerId: true } });
  if (!owner || owner.familyOwnerId) return { ok: false, message: "Aile üyelerini yalnızca ana hesap ekleyebilir." };
  if (!(await getFamilyPlan(ownerId))) return { ok: false, message: "Aile üyesi eklemek için Family / Friends gerekir." };
  const slots = memberSlots(await familySeats(ownerId));
  if ((await db.user.count({ where: { familyOwnerId: ownerId, isActive: true } })) >= slots)
    return { ok: false, message: `Family / Friends planın ${slots + 1} kişiyi kapsıyor; daha fazla aile üyesi için kişi ekleyerek planı genişlet.` };
  const now = new Date();
  const member = await db.user.create({
    data: {
      name,
      familyOwnerId: ownerId,
      // Members never sign in with an address of their own; this placeholder only keeps the column unique.
      email: `aile-${randomUUID()}@uye.netfener.invalid`,
      emailVerifiedAt: now,
      termsAcceptedAt: now,
      role: "STUDENT",
    },
    select: { id: true },
  });
  return { ok: true, memberId: member.id };
}

/** Removes a member profile and everything recorded for it. Only the owner can do this. */
export async function removeFamilyMember(ownerId: string, memberId: string) {
  const member = await db.user.findFirst({ where: { id: memberId, familyOwnerId: ownerId }, select: { id: true } });
  if (!member) return false;
  // Group-lesson bookings (plan allowance) keep their user by design, so they go first.
  await db.$transaction([
    db.groupLessonEnrollment.deleteMany({ where: { studentId: member.id } }),
    db.user.delete({ where: { id: member.id } }),
  ]);
  return true;
}

/** Issues a one-time, one-minute token to switch from `fromId` into `toId`, or null if they are not one family. */
export async function issueProfileSwitch(fromId: string, toId: string) {
  const [from, to] = await Promise.all([
    db.user.findUnique({ where: { id: fromId }, select: profileSelect }),
    db.user.findUnique({ where: { id: toId }, select: profileSelect }),
  ]);
  if (!from?.isActive || !to?.isActive || !canSwitchProfile(from, to)) return null;
  // Into a member's dashboard only while the Family / Friends runs; back to the owner always.
  if (to.familyOwnerId && !(await getFamilyPlan(to.familyOwnerId))) return null;
  const token = newToken();
  await db.authToken.create({ data: { userId: to.id, kind: "FAMILY_SWITCH", tokenHash: hashToken(token), expiresAt: new Date(Date.now() + SWITCH_TTL_MS) } });
  return token;
}

/** Used by the "family-switch" sign-in provider: claims the token once and returns the profile to sign in as. */
export async function consumeProfileSwitch(token: unknown) {
  if (!isTokenShaped(token)) return null;
  const now = new Date();
  const row = await db.authToken.findUnique({ where: { tokenHash: hashToken(token) } });
  if (!row || row.kind !== "FAMILY_SWITCH" || row.usedAt || row.expiresAt <= now) return null;
  const claimed = await db.authToken.updateMany({ where: { id: row.id, usedAt: null }, data: { usedAt: now } });
  if (claimed.count !== 1) return null;
  return db.user.findFirst({ where: { id: row.userId, isActive: true }, select: { id: true, name: true, email: true } });
}
