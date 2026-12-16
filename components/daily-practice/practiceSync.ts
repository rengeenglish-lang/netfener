"use client";

/**
 * Mirrors the practice studio's browser saves to the student's account (/api/practice/progress).
 *
 * - Browser keys look like `netfener:practice:v1:<userId>:<rest>`; the account stores `<rest>`.
 * - On opening the studio, account items newer than the browser copy are written into the browser,
 *   and browser items the account doesn't have yet (earlier, pre-sync progress) are uploaded.
 * - Each save is queued and sent in a batch shortly after; a page close flushes the queue.
 * Offline, signed out or failing requests never block practice: the browser copy keeps working.
 */

export type PracticeSummary = { streak: number; bestStreak: number; todayXp: number; weekXp: number; totalXp: number; dailyCap: number };

const prefixFor = (userId: string) => `netfener:practice:v1:${userId}:`;
const metaKey = (userId: string) => `netfener:practice:sync:${userId}`;
const SUMMARY_EVENT = "netfener-practice-summary";

const canSync = (userId: string) => typeof window !== "undefined" && !!userId && userId !== "guest" && userId !== "preview";

function readMeta(userId: string): Record<string, number> {
  try { return JSON.parse(localStorage.getItem(metaKey(userId)) || "{}") as Record<string, number>; } catch { return {}; }
}
function writeMeta(userId: string, meta: Record<string, number>) {
  try { localStorage.setItem(metaKey(userId), JSON.stringify(meta)); } catch { /* storage full or blocked */ }
}

function announce(summary: PracticeSummary | undefined) {
  if (summary) window.dispatchEvent(new CustomEvent<PracticeSummary>(SUMMARY_EVENT, { detail: summary }));
}

/** Lets the header show the streak whenever a save returns a fresh summary. */
export function onPracticeSummary(listener: (summary: PracticeSummary) => void) {
  const handler = (event: Event) => listener((event as CustomEvent<PracticeSummary>).detail);
  window.addEventListener(SUMMARY_EVENT, handler);
  return () => window.removeEventListener(SUMMARY_EVENT, handler);
}

const pending = new Map<string, { userId: string; value: unknown }>();
let timer: ReturnType<typeof setTimeout> | null = null;
let flushing = false;

async function flush(keepalive = false) {
  if (flushing && !keepalive) return;
  timer = null;
  const batch = [...pending.entries()].slice(0, 50);
  if (!batch.length) return;
  flushing = true;
  for (const [key] of batch) pending.delete(key);
  const byUser = new Map<string, { key: string; value: unknown }[]>();
  for (const [key, { userId, value }] of batch) {
    const items = byUser.get(userId) ?? [];
    items.push({ key: key.slice(prefixFor(userId).length), value });
    byUser.set(userId, items);
  }
  try {
    for (const [userId, items] of byUser) {
      const res = await fetch("/api/practice/progress", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ items }), keepalive, credentials: "same-origin" });
      if (!res.ok) continue;
      const data = (await res.json()) as { saved: { key: string; updatedAt: number }[]; summary?: PracticeSummary };
      const meta = readMeta(userId);
      for (const s of data.saved) meta[s.key] = s.updatedAt;
      // Unchanged values aren't re-saved by the server; mark them as in sync too.
      for (const item of items) meta[item.key] ??= Date.now();
      writeMeta(userId, meta);
      announce(data.summary);
    }
  } catch {
    // Offline: put the items back so the next save (or the next visit) retries them.
    for (const [key, entry] of batch) if (!pending.has(key)) pending.set(key, entry);
  } finally {
    flushing = false;
    if (pending.size) schedule();
  }
}

function schedule(delay = 1500) {
  if (timer) clearTimeout(timer);
  timer = setTimeout(() => void flush(), delay);
}

if (typeof window !== "undefined") {
  window.addEventListener("pagehide", () => { if (pending.size) void flush(true); });
}

/** Called by useSavedPractice after every browser save. */
export function queuePracticeSave(fullKey: string, value: unknown) {
  const userId = fullKey.match(/^netfener:practice:v1:([^:]+):/)?.[1];
  if (!userId || !canSync(userId) || value === undefined) return;
  // The account accepts the same simple keys the studio builds; anything else stays in the browser.
  if (!/^[A-Za-z0-9:_.-]{1,200}$/.test(fullKey.slice(prefixFor(userId).length))) return;
  pending.set(fullKey, { userId, value });
  schedule();
}

/**
 * Brings the account's progress into the browser (and uploads browser-only progress). Resolves to
 * the number of browser items that changed, so the studio can re-read them, plus the streak.
 */
export async function syncPracticeFromAccount(userId: string): Promise<{ changed: number; summary?: PracticeSummary }> {
  if (!canSync(userId)) return { changed: 0 };
  let data: { items: { key: string; value: unknown; updatedAt: number }[]; summary: PracticeSummary };
  try {
    const res = await fetch("/api/practice/progress", { credentials: "same-origin", cache: "no-store" });
    if (!res.ok) return { changed: 0 };
    data = await res.json();
  } catch {
    return { changed: 0 };
  }
  const prefix = prefixFor(userId);
  const meta = readMeta(userId);
  const onServer = new Set<string>();
  let changed = 0;
  for (const item of data.items) {
    onServer.add(item.key);
    const local = (() => { try { return localStorage.getItem(prefix + item.key); } catch { return null; } })();
    const serverValue = JSON.stringify(item.value);
    if (local === serverValue) { meta[item.key] = Math.max(meta[item.key] ?? 0, item.updatedAt); continue; }
    // The account wins when the browser has nothing, or its copy is older than the account's.
    if (local === null || (meta[item.key] ?? 0) < item.updatedAt) {
      try { localStorage.setItem(prefix + item.key, serverValue); changed += 1; meta[item.key] = item.updatedAt; } catch { /* storage blocked */ }
    } else {
      queuePracticeSave(prefix + item.key, JSON.parse(local));
    }
  }
  // Progress saved in this browser before syncing existed: send it up once.
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (!key?.startsWith(prefix)) continue;
      const rest = key.slice(prefix.length);
      if (onServer.has(rest) || meta[rest]) continue;
      try { queuePracticeSave(key, JSON.parse(localStorage.getItem(key) ?? "null")); } catch { /* not JSON: skip */ }
    }
  } catch { /* storage blocked */ }
  writeMeta(userId, meta);
  announce(data.summary);
  return { changed, summary: data.summary };
}
