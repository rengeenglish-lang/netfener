import "server-only";
import { isAdmin } from "@/lib/roles";
import { db } from "@/server/db";
import { addedEsolLevelsIn, decideEsolAdd, esolLevelOfRef, esolLevelRef, esolLevelsIn, nextEsolLevel, type EsolAddDecision } from "@/lib/esol";
import { getFamilyPlan } from "@/server/services/plans.service";
import { examCardName } from "@/lib/exam-picks";
import type { CambridgeLevel } from "@/content/cambridge-tests/types";

type Student = { id: string; role: string };

/** Staff and Gold holders may follow several ESOL levels at once. */
export async function canHoldSeveralEsolLevels(user: Student) {
  if (isAdmin(user.role) || user.role === "TEACHER") return true;
  return Boolean(await getFamilyPlan(user.id));
}

async function savedRefs(userId: string) {
  const rows = await db.savedTest.findMany({ where: { userId }, select: { ref: true } });
  return rows.map((r) => r.ref);
}

export async function esolLevelsOf(userId: string) {
  return esolLevelsIn(await savedRefs(userId));
}

export async function addedEsolLevelsOf(userId: string) {
  return addedEsolLevelsIn(await savedRefs(userId));
}

export async function hasAddedEsolLevel(userId: string, level: CambridgeLevel) {
  return (await addedEsolLevelsOf(userId)).includes(level);
}

/** "Ekle" on an ESOL card: adds the whole level when the account may hold it; otherwise says why not. */
export async function addEsolLevel(user: Student, level: CambridgeLevel): Promise<EsolAddDecision> {
  const family = await canHoldSeveralEsolLevels(user);
  // One exam without an Gold: a learner following another exam is offered a switch instead.
  const other = family ? null : await db.userExamInterest.findFirst({ where: { userId: user.id }, orderBy: { position: "asc" }, select: { examCode: true } });
  if (other) return { kind: "other-exam", current: examCardName(other.examCode) };
  const decision = decideEsolAdd(await esolLevelsOf(user.id), level, family);
  if (decision.kind === "add" || decision.kind === "already") {
    const ref = esolLevelRef(level);
    await db.savedTest.upsert({ where: { userId_ref: { userId: user.id, ref } }, update: {}, create: { userId: user.id, ref } });
  }
  return decision;
}

/**
 * "Evet, sonraki seviyeyi ekle": swaps the account's ESOL level for the next one. The old level's set
 * leaves Çocuk Alanı; its results and shields stay in the reports.
 */
export async function moveToNextEsolLevel(userId: string): Promise<CambridgeLevel | null> {
  const refs = await savedRefs(userId);
  const levels = esolLevelsIn(refs);
  const current = levels[levels.length - 1];
  const next = current ? nextEsolLevel(current) : null;
  if (!current || !next) return null;
  const old = refs.filter((ref) => esolLevelOfRef(ref) !== null);
  const nextRef = esolLevelRef(next);
  await db.$transaction([
    db.savedTest.deleteMany({ where: { userId, ref: { in: old } } }),
    db.savedTest.create({ data: { userId, ref: nextRef } }),
  ]);
  return next;
}

/** "Evet, ESOL'e geç": the learner's one exam becomes this ESOL level (other exams and levels are cleared). */
export async function switchToEsolLevel(userId: string, level: CambridgeLevel) {
  await db.$transaction([
    db.userExamInterest.deleteMany({ where: { userId } }),
    db.savedTest.deleteMany({ where: { userId, ref: { startsWith: "cambridge:" } } }),
    db.savedTest.create({ data: { userId, ref: esolLevelRef(level) } }),
  ]);
}
