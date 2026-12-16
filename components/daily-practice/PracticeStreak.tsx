"use client";

import { useEffect, useState } from "react";
import { Flame } from "lucide-react";
import { onPracticeSummary, type PracticeSummary } from "./practiceSync";

/** The signed-in student's practice streak and today's XP, updated after every save. */
export default function PracticeStreak({ locale }: { locale: string }) {
  const tr = locale === "tr";
  const [summary, setSummary] = useState<PracticeSummary | null>(null);
  useEffect(() => onPracticeSummary(setSummary), []);
  if (!summary) return null;
  const full = summary.todayXp >= summary.dailyCap;
  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-[color:var(--border)] bg-[color:var(--surface)] px-3 py-1 text-xs font-bold text-[color:var(--foreground)]" title={tr ? `Bu hafta ${summary.weekXp} XP · toplam ${summary.totalXp} XP` : `${summary.weekXp} XP this week · ${summary.totalXp} XP in total`}>
      <Flame size={15} className={summary.streak > 0 ? "text-orange-500" : "text-[color:var(--muted)]"} aria-hidden="true" />
      {tr ? `${summary.streak} gün seri` : `${summary.streak}-day streak`}
      <span className="text-[color:var(--muted)]">·</span>
      <span className="text-[color:var(--accent-strong)]">{tr ? `Bugün ${summary.todayXp} XP` : `${summary.todayXp} XP today`}{full ? (tr ? " (günlük üst sınır)" : " (daily max)") : ""}</span>
    </span>
  );
}
