import "server-only";
import { CAMBRIDGE_TESTS, cambridgeTestHref, levelMeta } from "@/content/cambridge-tests/registry";
import type { CambridgeLevel } from "@/content/cambridge-tests/types";
import { listSavedTests } from "@/server/services/saved-tests.service";
import { listCambridgeResults, type CambridgeResultRow } from "@/server/services/cambridge-results.service";
import { isKidsLevel, isKidsRef, kidJourney } from "@/lib/kids";

export type KidTest = { ref: string; testId: string; title: string; level: CambridgeLevel; e: string; colour: string; parts: { label: string; href: string }[]; bestShields: number | null };

/** Everything the kids' dashboard shows, from the child's added tests and saved Cambridge results. */
export async function kidsOverview(userId: string) {
  const [saved, allResults] = await Promise.all([listSavedTests(userId), listCambridgeResults(userId)]);
  const results = allResults.filter((r) => isKidsLevel(r.level) && r.shields !== null);
  const shieldsOf = (r: CambridgeResultRow) => r.shields ?? 0;

  const tests: KidTest[] = saved
    .filter((t) => isKidsRef(t.ref))
    .map((t) => {
      const testId = t.ref.slice("cambridge:".length);
      const test = CAMBRIDGE_TESTS.find((c) => c.id === testId)!;
      const mine = results.filter((r) => r.testId === testId);
      return {
        ref: t.ref, testId, title: test.title, level: test.level, e: levelMeta(test.level).e, colour: levelMeta(test.level).colour,
        parts: t.parts, bestShields: mine.length ? Math.max(...mine.map(shieldsOf)) : null,
      };
    });

  const totalShields = results.reduce((n, r) => n + shieldsOf(r), 0);
  const last = results[results.length - 1] ?? null;
  const highest = results.length ? Math.max(...results.map(shieldsOf)) : 0;
  const average = results.length ? Math.round((totalShields / results.length) * 10) / 10 : 0;

  // Traits: each paper part over the last 10 results, e.g. "Listening · Part 3".
  const byPart = new Map<string, { right: number; all: number }>();
  for (const r of results.slice(-10)) {
    const paper = CAMBRIDGE_TESTS.find((t) => t.id === r.testId)?.papers.find((p) => p.id === r.paperId)?.name ?? r.paperId;
    for (const p of r.parts) {
      if (!p.total) continue;
      const k = `${paper} · ${p.title}`;
      const cur = byPart.get(k) ?? { right: 0, all: 0 };
      byPart.set(k, { right: cur.right + p.correct, all: cur.all + p.total });
    }
  }
  const traits = [...byPart.entries()].map(([name, v]) => ({ name, pct: Math.round((v.right / v.all) * 100) })).sort((a, b) => b.pct - a.pct);

  // Continue: the first added test not finished yet, else the next test at the level they play most.
  const finished = new Set(results.map((r) => r.testId));
  const nextAdded = tests.find((t) => !finished.has(t.testId));
  const level = (last?.level as CambridgeLevel | undefined) ?? tests[0]?.level ?? "starters";
  const nextInLibrary = CAMBRIDGE_TESTS.filter((t) => t.level === level).sort((a, b) => a.no - b.no).find((t) => !finished.has(t.id));
  const continueTo = nextAdded
    ? { title: nextAdded.title, href: nextAdded.parts[0].href }
    : nextInLibrary
      ? { title: nextInLibrary.title, href: cambridgeTestHref(nextInLibrary.id, nextInLibrary.papers.length > 1 ? nextInLibrary.papers[0].id : undefined) }
      : { title: "Cambridge testleri", href: "/cambridge/testler" };

  // Shields per level and paper, latest result each, for the progress chart.
  const latestByPaper = new Map<string, { level: CambridgeLevel; paper: string; shields: number }>();
  for (const r of results) {
    const paper = CAMBRIDGE_TESTS.find((t) => t.id === r.testId)?.papers.find((p) => p.id === r.paperId)?.name ?? r.paperId;
    latestByPaper.set(`${r.level}|${r.paperId}`, { level: r.level as CambridgeLevel, paper, shields: shieldsOf(r) });
  }

  return {
    tests,
    journey: kidJourney(totalShields),
    totalShields,
    sessions: results.length,
    highest,
    lastShields: last ? shieldsOf(last) : 0,
    average,
    strongest: traits[0] ?? null,
    weakest: traits.length > 1 ? traits[traits.length - 1] : null,
    lastAchievement: last
      ? { title: CAMBRIDGE_TESTS.find((t) => t.id === last.testId)?.title ?? last.testId, paper: CAMBRIDGE_TESTS.find((t) => t.id === last.testId)?.papers.find((p) => p.id === last.paperId)?.name ?? last.paperId, shields: shieldsOf(last), e: levelMeta(last.level as CambridgeLevel).e }
      : null,
    continueTo,
    papers: [...latestByPaper.values()],
    recent: results.slice(-5).reverse().map((r) => ({ id: r.id, title: CAMBRIDGE_TESTS.find((t) => t.id === r.testId)?.title ?? r.testId, paper: r.paperId, shields: shieldsOf(r), correct: r.correct, total: r.total, date: r.createdAt })),
  };
}
