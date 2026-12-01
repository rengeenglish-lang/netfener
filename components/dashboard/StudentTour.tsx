"use client";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { usePathname } from "next/navigation";
import { tourExam, tourSteps, tourStorageKey, type TourExam } from "@/lib/student-tour";

const dismissedInMemory = new Set<string>();
export function TourStartButton({ className = "ghost-button text-sm" }: { className?: string }) {
  return <button type="button" className={className} onClick={() => window.dispatchEvent(new Event("netfener:start-tour"))}>Site turu</button>;
}

export function StudentTour({ userId, activeExam }: { userId: string; activeExam: TourExam | null }) {
  const path = usePathname();
  const exam = tourExam(path, activeExam);
  const [run, setRun] = useState<{ exam: TourExam | null; examOnly: boolean } | null>(null);
  const [index, setIndex] = useState(0);
  const [rect, setRect] = useState<{ top: number; left: number; width: number; height: number } | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const originFocus = useRef<HTMLElement | null>(null);
  const generalKey = tourStorageKey(userId, "general");
  const examKey = exam ? tourStorageKey(userId, exam.slug) : null;
  const steps = tourSteps(run?.exam ?? null, run?.examOnly);
  const step = steps[index];
  useEffect(() => {
    const seen = (key: string) => {
      if (dismissedInMemory.has(key)) return true;
      try { return localStorage.getItem(key) === "done"; } catch { return false; }
    };
    const start = (manual: boolean) => {
      if (document.querySelector("dialog[open], [role='dialog']")) return;
      const generalSeen = seen(generalKey);
      if (!manual && generalSeen && (!examKey || seen(examKey))) return;
      originFocus.current = document.activeElement as HTMLElement;
      setIndex(0); setRun({ exam: tourExam(path, activeExam), examOnly: !manual && generalSeen });
    };
    const restart = () => start(true);
    window.addEventListener("netfener:start-tour", restart);
    // Never interrupt an in-progress test, lesson, checkout or writing exercise.
    const safeLanding = path === "/dashboard" || /^\/exams(?:\/[^/]+(?:\/(konular|pratik|denemeler|kaynaklar|canli-dersler|ilerleme))?)?\/?$/.test(path);
    const timer = safeLanding ? window.setTimeout(() => start(false), 1400) : null;
    return () => { if (timer) clearTimeout(timer); window.removeEventListener("netfener:start-tour", restart); };
  }, [path, activeExam, generalKey, examKey]);
  useEffect(() => {
    if (!run || !dialog.current) return;
    const el = dialog.current;
    if (!el.open) el.showModal();
    const update = () => {
      const candidates = [...document.querySelectorAll<HTMLAnchorElement>("a[href]")];
      const target = candidates.find(a => !el.contains(a) && a.getAttribute("href") === step.href && a.getClientRects().length > 0)
        ?? document.querySelector<HTMLElement>("button[aria-controls='learning-menu']");
      const r = target?.getBoundingClientRect();
      setRect(r && r.width > 0 && r.height > 0 && r.top >= 0 && r.bottom <= window.innerHeight ? { top: r.top, left: r.left, width: r.width, height: r.height } : null);
    };
    update(); window.addEventListener("resize", update); window.addEventListener("scroll", update, true);
    el.querySelector<HTMLButtonElement>("[data-tour-next]")?.focus();
    return () => { window.removeEventListener("resize", update); window.removeEventListener("scroll", update, true); };
  }, [run, step.href]);
  function finish() {
    const keys = [generalKey, ...(run?.exam ? [tourStorageKey(userId, run.exam.slug)] : [])];
    for (const key of keys) { dismissedInMemory.add(key); try { localStorage.setItem(key, "done"); } catch { /* In-memory suppression still works. */ } }
    dialog.current?.close(); setRun(null); setRect(null); originFocus.current?.focus();
  }
  if (!run) return null;
  return createPortal(<dialog ref={dialog} aria-labelledby="student-tour-title" aria-describedby="student-tour-copy" onCancel={e => { e.preventDefault(); finish(); }} className="fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none border-0 bg-transparent p-0 text-[color:var(--foreground)] backdrop:bg-slate-950/40">
    {rect && <div aria-hidden="true" className="pointer-events-none fixed rounded-xl border-4 border-[color:var(--accent)] bg-white/10 shadow-[0_0_0_4px_white]" style={{ top: rect.top - 3, left: rect.left - 3, width: rect.width + 6, height: rect.height + 6 }} />}
    <section className="fixed inset-x-3 bottom-4 max-h-[75dvh] overflow-y-auto rounded-3xl border border-[color:var(--border)] bg-[color:var(--surface)] p-6 shadow-2xl sm:left-auto sm:right-6 sm:w-[400px]">
      <div className="flex items-center justify-between gap-3"><p className="text-xs font-bold uppercase tracking-wider">{run.exam?.name ?? "Netfener"} · {index + 1} / {steps.length}</p><button type="button" onClick={finish} className="rounded-lg px-3 py-2 text-sm underline focus-ring">Atla</button></div>
      <progress className="mt-3 h-1.5 w-full accent-[color:var(--accent)]" aria-label="Tur ilerlemesi" max={steps.length} value={index + 1} />
      <h2 id="student-tour-title" className="mt-4 text-2xl font-extrabold">{step.title}</h2>
      <p id="student-tour-copy" className="mt-3 text-sm leading-7">{step.body}</p>
      {!rect && <p className="mt-2 text-xs text-[color:var(--muted)]">Bu bölüme aşağıdaki bağlantıdan ulaşabilirsin.</p>}
      <a href={step.href} onClick={finish} className="mt-4 inline-block py-2 font-bold underline focus-ring">{step.label} →</a>
      <div className="mt-5 flex justify-between gap-3"><button type="button" disabled={index === 0} onClick={() => setIndex(i => i - 1)} className="secondary-button disabled:opacity-40">Geri</button><button type="button" data-tour-next onClick={() => index === steps.length - 1 ? finish() : setIndex(i => i + 1)} className="primary-button">{index === steps.length - 1 ? "Bitir" : "İleri"}</button></div>
      <p className="mt-4 text-xs text-[color:var(--muted)]">Site turu düğmesiyle yeniden açabilirsin. Tercihin bu tarayıcıda hesabına özel saklanır.</p>
    </section>
  </dialog>, document.body);
}
