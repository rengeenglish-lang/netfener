import "server-only";
import { db } from "@/server/db";
import { decideEsolAdd, esolLevelOfRef, esolLevelRef, esolLevelsIn, nextEsolLevel, type EsolAddDecision } from "@/lib/esol";
import { getFamilyPlan } from "@/server/services/plans.service";
import type { CambridgeLevel } from "@/content/cambridge-tests/types";

type Student = { id: string; role: string };

/** Staff and Aile planı holders may follow several ESOL levels at once. */
export async function canHoldSeveralEsolLevels(user: Student) {
  if (user.role === "ADMIN" || user.role === "TEACHER") return true;
  return Boolean(await getFamilyPlan(user.id));
}

async function savedRefs(userId: string) {
  const rows = await db.savedTest.findMany({ where: { userId }, select: { ref: true } });
  return rows.map((r) => r.ref);
}

export async function esolLevelsOf(userId: string) {
  return esolLevelsIn(await savedRefs(userId));
}

/** "Ekle" on an ESOL card: adds the whole level when the account may hold it; otherwise says why not. */
export async function addEsolLevel(user: Student, level: CambridgeLevel): Promise<EsolAddDecision> {
  const decision = decideEsolAdd(await esolLevelsOf(user.id), level, await canHoldSeveralEsolLevels(user));
  if (decision.kind === "add") {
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
