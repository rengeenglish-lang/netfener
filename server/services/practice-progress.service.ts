import "server-only";
import { z } from "zod";
import { db } from "@/server/db";
import { computeStreak, dayKey, weekStartKey } from "@/lib/engagement";
import { Prisma } from "@/lib/generated/prisma/client";

/**
 * İngilizce pratik progress in the account. The browser keeps its own copy (works offline and for
 * guests); signed-in students' saves are mirrored here so progress follows them across devices.
 * Each saved change earns practice XP (capped per day), which feeds the study streak and the weekly
 * leaderboard.
 */
export const PRACTICE_XP_PER_SAVE = 5;
export const PRACTICE_XP_DAILY_CAP = 150;
const MAX_ITEMS_PER_USER = 5000;

const keySchema = z.string().regex(/^[A-Za-z0-9:_.-]{1,200}$/);
const itemsSchema = z.array(z.object({ key: keySchema, value: z.unknown() })).min(1).max(50);

export async function listPracticeProgress(userId: string) {
  const rows = await db.practiceProgress.findMany({ where: { userId }, select: { key: true, value: true, updatedAt: true }, orderBy: { updatedAt: "desc" }, take: MAX_ITEMS_PER_USER });
  return rows.map((r) => ({ key: r.key, value: r.value, updatedAt: r.updatedAt.getTime() }));
}

/** Saves changed items and returns their server timestamps; unchanged values earn no XP. */
export async function savePracticeProgress(userId: string, raw: unknown, now = new Date()) {
  const items = itemsSchema.parse(raw);
  const seen = new Map(items.map((item) => [item.key, item.value]));
  for (const [key, value] of seen) {
    if (value === undefined) throw new Error(`Boş değer: ${key}`);
    if (JSON.stringify(value).length > 16000) throw new Error(`Kayıt çok büyük: ${key}`);
  }
  const keys = [...seen.keys()];
  const existing = await db.practiceProgress.findMany({ where: { userId, key: { in: keys } }, select: { key: true, value: true } });
  const before = new Map(existing.map((e) => [e.key, JSON.stringify(e.value)]));
  if (existing.length < keys.length) {
    const total = await db.practiceProgress.count({ where: { userId } });
    if (total + (keys.length - existing.length) > MAX_ITEMS_PER_USER) throw new Error("Pratik kayıt sınırına ulaşıldı.");
  }
  const changed = keys.filter((key) => before.get(key) !== JSON.stringify(seen.get(key)));
  const saved = await db.$transaction(changed.map((key) => db.practiceProgress.upsert({
    where: { userId_key: { userId, key } },
    create: { userId, key, value: seen.get(key) as Prisma.InputJsonValue },
    update: { value: seen.get(key) as Prisma.InputJsonValue },
    select: { key: true, updatedAt: true },
  })));
  // Drafts being typed (writing, notes) are saved often; only finished-looking changes earn XP, and
  // never more than the daily cap.
  const earning = changed.filter((key) => !/(writing|notes|transfer|mediation|reflection)/.test(key)).length;
  let xp = 0;
  if (earning > 0) {
    const day = dayKey(now);
    const today = await db.practiceDay.findUnique({ where: { userId_day: { userId, day } }, select: { xp: true } });
    xp = Math.max(0, Math.min(earning * PRACTICE_XP_PER_SAVE, PRACTICE_XP_DAILY_CAP - (today?.xp ?? 0)));
    if (xp > 0) await db.practiceDay.upsert({ where: { userId_day: { userId, day } }, create: { userId, day, xp }, update: { xp: { increment: xp } } });
  }
  return { saved: saved.map((s) => ({ key: s.key, updatedAt: s.updatedAt.getTime() })), xp };
}

/** Practice days and XP for the studio header and the dashboard card. */
export async function practiceSummary(userId: string, now = new Date()) {
  const since = dayKey(new Date(now.getTime() - 400 * 86400000));
  const days = await db.practiceDay.findMany({ where: { userId, day: { gte: since } }, select: { day: true, xp: true } });
  const today = dayKey(now);
  const week = weekStartKey(now);
  const streak = computeStreak(days.filter((d) => d.xp > 0).map((d) => d.day), today);
  const total = await db.practiceDay.aggregate({ where: { userId }, _sum: { xp: true } });
  return {
    streak: streak.current,
    bestStreak: streak.best,
    todayXp: days.find((d) => d.day === today)?.xp ?? 0,
    weekXp: days.filter((d) => d.day >= week).reduce((sum, d) => sum + d.xp, 0),
    totalXp: total._sum.xp ?? 0,
    dailyCap: PRACTICE_XP_DAILY_CAP,
  };
}
