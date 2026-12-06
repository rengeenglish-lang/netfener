import "server-only";
import { CAMBRIDGE_TESTS, cambridgeTestHref, levelMeta } from "@/content/cambridge-tests/registry";
import type { CambridgeLevel } from "@/content/cambridge-tests/types";
import { listSavedTests } from "@/server/services/saved-tests.service";
import { listCambridgeResults, type CambridgeResultRow } from "@/server/services/cambridge-results.service";
import { isCambridgeRef, isKidsLevel, kidJourney } from "@/lib/kids";

/** One test in a set: best shields for Starters/Movers/Flyers, best Cambridge Scale score for Key/Preliminary. */
export type KidTest = { testId: string; no: number; title: string; href: string; bestShields: number | null; bestScore: number | null };
export type KidSet = { ref: string; level: CambridgeLevel; name: string; colour: string; tests: KidTest[]; done: number };

/** Everything the kids' dashboard shows, from the child's added sets (or single tests) and saved Cambridge results. */
export async function kidsOverview(userId: string) {
  const [saved, allResults] = await Promise.all([listSavedTests(userId), listCambridgeResults(userId)]);
  const results = allResults.filter((r) => isKidsLevel(r.level) && r.shields !== null);
  const shieldsOf = (r: CambridgeResultRow) => r.shields ?? 0;
  const best = (testId: string) => {
    const mine = results.filter((r) => r.testId === testId);
    return mine.length ? Math.max(...mine.map(shieldsOf)) : null;
  };
  const bestScore = (testId: string) => {
    const mine = allResults.filter((r) => r.testId === testId && r.scaleScore !== null);
    return mine.length ? Math.max(...mine.map((r) => r.scaleScore ?? 0)) : null;
  };
  const kidTest = (t: (typeof CAMBRIDGE_TESTS)[number]): KidTest => ({ testId: t.id, no: t.no, title: t.title, href: cambridgeTestHref(t.id), bestShields: best(t.id), bestScore: bestScore(t.id) });

  // Each added Cambridge set (e.g. "cambridge:movers", "cambridge:key") brings every released test of that level; single tests added
  // earlier join the set of their level.
  const sets: KidSet[] = [];
  for (const item of saved.filter((t) => isCambridgeRef(t.ref))) {
    const id = item.ref.slice("cambridge:".length);
    const level = (item.set?.level ?? CAMBRIDGE_TESTS.find((t) => t.id === id)?.level) as CambridgeLevel | undefined;
    if (!level) continue;
    let set = sets.find((x) => x.level === level);
    if (!set) {
      set = { ref: item.ref, level, name: levelMeta(level).name, colour: levelMeta(level).colour, tests: [], done: 0 };
      sets.push(set);
    }
    const add = item.set ? CAMBRIDGE_TESTS.filter((t) => t.level === level) : CAMBRIDGE_TESTS.filter((t) => t.id === id);
    for (const t of add) if (!set.tests.some((x) => x.testId === t.id)) set.tests.push(kidTest(t));
    if (item.set) set.ref = item.ref;
  }
  for (const set of sets) {
    set.tests.sort((a, b) => a.no - b.no);
    set.done = set.tests.filter((t) => t.bestShields !== null || t.bestScore !== null).length;
  }

  const totalShields = results.reduce((n, r) => n + shieldsOf(r), 0);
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

  // Continue: the first unfinished test in the added sets, else the next test at the level they play most.
  // Prefer the set of the level they played last, then the other sets in the order shown.
  const lastLevel = allResults[allResults.length - 1]?.level;
  const ordered = [...sets].sort((a, b) => Number(b.level === lastLevel) - Number(a.level === lastLevel));
  const nextAdded = ordered.flatMap((x) => x.tests).find((t) => t.bestShields === null && t.bestScore === null);
  const finished = new Set(results.map((r) => r.testId));
  const level = (results[results.length - 1]?.level as CambridgeLevel | undefined) ?? sets[0]?.level ?? "starters";
  const nextInLibrary = CAMBRIDGE_TESTS.filter((t) => t.level === level).sort((a, b) => a.no - b.no).find((t) => !finished.has(t.id));
  const continueTo = nextAdded
    ? { title: nextAdded.title, href: nextAdded.href }
    : nextInLibrary
      ? { title: nextInLibrary.title, href: cambridgeTestHref(nextInLibrary.id) }
      : { title: "Cambridge testleri", href: "/cambridge/testler" };

  // Shields per level and paper, latest result each, for the progress chart.
  const latestByPaper = new Map<string, { level: CambridgeLevel; paper: string; shields: number }>();
  for (const r of results) {
    const paper = CAMBRIDGE_TESTS.find((t) => t.id === r.testId)?.papers.find((p) => p.id === r.paperId)?.name ?? r.paperId;
    latestByPaper.set(`${r.level}|${r.paperId}`, { level: r.level as CambridgeLevel, paper, shields: shieldsOf(r) });
  }

  const last = results[results.length - 1] ?? null;
  return {
    sets,
    journey: kidJourney(totalShields),
    totalShields,
    sessions: results.length,
    highest,
    lastShields: last ? shieldsOf(last) : 0,
    average,
    // Only name a strongest part once there is a real score, and a weakest one that is actually weaker.
    strongest: traits[0] && traits[0].pct > 0 ? traits[0] : null,
    weakest: traits.length > 1 && traits[traits.length - 1].pct < traits[0].pct ? traits[traits.length - 1] : null,
    lastAchievement: last
      ? { title: CAMBRIDGE_TESTS.find((t) => t.id === last.testId)?.title ?? last.testId, paper: CAMBRIDGE_TESTS.find((t) => t.id === last.testId)?.papers.find((p) => p.id === last.paperId)?.name ?? last.paperId, shields: shieldsOf(last), e: levelMeta(last.level as CambridgeLevel).e }
      : null,
    continueTo,
    papers: [...latestByPaper.values()],
    recent: results.slice(-5).reverse().map((r) => ({ id: r.id, title: CAMBRIDGE_TESTS.find((t) => t.id === r.testId)?.title ?? r.testId, paper: r.paperId, shields: shieldsOf(r), correct: r.correct, total: r.total, date: r.createdAt })),
  };
}
