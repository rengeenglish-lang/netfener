import { LEVELS } from "@/content/cambridge-tests/metadata";
import type { CambridgeLevel } from "@/content/cambridge-tests/types";

/**
 * ESOL (Cambridge English) levels on a student's account. "Ekle" on an ESOL card adds a whole level
 * (saved-test ref cambridge:<level>). Without an Gold an account follows one level at a time;
 * adding another offers to move on to the next level instead.
 */
export const ESOL_LEVELS: CambridgeLevel[] = LEVELS.map((l) => l.id);

export const esolLevelRef = (level: CambridgeLevel) => `cambridge:${level}`;

export const isEsolLevel = (value: string): value is CambridgeLevel => (ESOL_LEVELS as string[]).includes(value);

/** The level a saved ref belongs to: a whole set (cambridge:movers) or one test (cambridge:movers-3). */
export function esolLevelOfRef(ref: string): CambridgeLevel | null {
  const m = /^cambridge:([a-z]+)(?:-\d+)?$/.exec(ref);
  return m && isEsolLevel(m[1]) ? m[1] : null;
}

/** The ESOL levels among a student's saved refs, lowest first. */
export function esolLevelsIn(refs: Iterable<string>): CambridgeLevel[] {
  const found = new Set<CambridgeLevel>();
  for (const ref of refs) {
    const level = esolLevelOfRef(ref);
    if (level) found.add(level);
  }
  return ESOL_LEVELS.filter((l) => found.has(l));
}

/** Only adding a whole level unlocks its mocks; legacy single-test bookmarks do not. */
export function addedEsolLevelsIn(refs: Iterable<string>): CambridgeLevel[] {
  const saved = new Set(refs);
  return ESOL_LEVELS.filter((level) => saved.has(esolLevelRef(level)));
}

export function nextEsolLevel(level: CambridgeLevel): CambridgeLevel | null {
  return ESOL_LEVELS[ESOL_LEVELS.indexOf(level) + 1] ?? null;
}

export type EsolAddDecision =
  | { kind: "add" }
  | { kind: "already" }
  /** No Gold and another level is already on the account: offer the next level instead. */
  | { kind: "one-level"; current: CambridgeLevel; next: CambridgeLevel | null }
  /** No Gold and the learner already follows another exam (e.g. IELTS): offer to switch to ESOL. */
  | { kind: "other-exam"; current: string };

export function decideEsolAdd(current: CambridgeLevel[], target: CambridgeLevel, family: boolean): EsolAddDecision {
  if (current.includes(target)) return { kind: "already" };
  if (family || current.length === 0) return { kind: "add" };
  const top = current[current.length - 1];
  return { kind: "one-level", current: top, next: nextEsolLevel(top) };
}
