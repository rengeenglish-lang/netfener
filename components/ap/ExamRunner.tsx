"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { BookOpen, Calculator, Clock, ScanLine, ChevronLeft, ChevronRight, Contrast, Flag, NotebookPen, Type, WifiOff, X } from "lucide-react";
import {
  apFinishSectionAction,
  apRunnerStateAction,
  apSaveAction,
  apStartNextSectionAction,
  apSubmitAction,
  apTabAction,
} from "@/app/actions/ap";
import { type Highlight, AP_AUTOSAVE_MS, AP_HOME, AP_PRACTICE_LABEL, AP_WARNINGS_MIN, choiceLetters, formatClock, wordCount } from "@/lib/ap";
import type { AnswerInput, RunnerState } from "@/server/services/ap.service";
import { ApImage } from "@/components/ap/ApMedia";
import { Highlightable } from "@/components/ap/Highlightable";
import { CalculatorWindow } from "@/components/ap/CalculatorWindow";
import { LineReader } from "@/components/ap/LineReader";
import { ReadAloud } from "@/components/ap/ReadAloud";

type Answer = { response: string | null; flagged: boolean };
type Pending = Record<string, { response?: string | null; flagged?: boolean }>;

const store = {
  get<T>(key: string, fallback: T): T {
    try {
      const raw = localStorage.getItem(key);
      return raw ? (JSON.parse(raw) as T) : fallback;
    } catch {
      return fallback;
    }
  },
  set(key: string, value: unknown) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {}
  },
};

const PREF_EVENT = "ap-pref";
const PANEL_NAME = { notes: "Scratch notes", ref: "Reference sheet" } as const;

/**
 * The exam screen's own calm testing palette (white workspace, dark text, blue for actions and
 * selected answers), set as local colour tokens so it ignores the site's green theme and dark mode.
 */
const EXAM_THEME = {
  "--brand": "#1d4ed8",
  "--brand-soft": "#eff6ff",
  "--canvas": "#f3f4f6",
  "--surface": "#ffffff",
  "--border": "#d1d5db",
  "--foreground": "#111827",
  colorScheme: "light",
} as React.CSSProperties;

/** A display preference kept in this browser; the server render uses the default. */
function usePref<T>(key: string, fallback: T): [T, (value: T) => void] {
  const raw = useSyncExternalStore(
    (cb) => {
      window.addEventListener(PREF_EVENT, cb);
      return () => window.removeEventListener(PREF_EVENT, cb);
    },
    () => {
      try {
        return localStorage.getItem(key);
      } catch {
        return null;
      }
    },
    () => null,
  );
  let value = fallback;
  try {
    if (raw !== null) value = JSON.parse(raw) as T;
  } catch {}
  const set = (next: T) => {
    store.set(key, next);
    window.dispatchEvent(new Event(PREF_EVENT));
  };
  return [value, set];
}

/**
 * The AP exam screen. The server owns the clock (section end time) and what can be answered; this
 * screen only shows it. Answers save every few seconds and on change; unsent changes are kept in
 * the browser and sent again when the connection comes back, so a refresh or a dropped connection
 * loses nothing.
 */
export type RunnerResult = { ok: true; state: RunnerState } | { ok: false; message: string };
export type RunnerApi = {
  save: (attemptId: string, answers: AnswerInput[]) => Promise<{ ok: boolean; message?: string }>;
  finishSection: (attemptId: string, answers: AnswerInput[]) => Promise<RunnerResult>;
  startNextSection: (attemptId: string) => Promise<RunnerResult>;
  submit: (attemptId: string, answers: AnswerInput[]) => Promise<RunnerResult>;
  refresh: (attemptId: string) => Promise<RunnerResult>;
  tab: (attemptId: string) => Promise<void>;
};

const SERVER_API: RunnerApi = {
  save: apSaveAction,
  finishSection: apFinishSectionAction,
  startNextSection: apStartNextSectionAction,
  submit: apSubmitAction,
  refresh: apRunnerStateAction,
  tab: apTabAction,
};

/** `api` and `doneHref` are replaced by the test preview, which runs entirely in the browser. */
export function ExamRunner({ initial, api = SERVER_API, doneHref, banner }: { initial: RunnerState; api?: RunnerApi; doneHref?: string; banner?: React.ReactNode }) {
  const router = useRouter();
  const [state, setState] = useState(initial);
  const [answers, setAnswers] = useState<Record<string, Answer>>(initial.answers);
  const [current, setCurrent] = useState(0);
  const [now, setNow] = useState(() => Date.now());
  const [offset, setOffset] = useState(() => new Date(initial.serverNow).getTime() - Date.now());
  const [saveState, setSaveState] = useState<"saved" | "saving" | "offline" | "error">("saved");
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [confirm, setConfirm] = useState<"section" | "submit" | null>(null);
  const [busy, setBusy] = useState(false);
  const [textSize, setTextSize] = usePref("ap-text-size", 1);
  const [contrast, setContrast] = usePref("ap-contrast", false);
  // Highlights & Notes on the passage and question text, kept in this browser for the attempt.
  const [highlights, setHighlights] = usePref<Record<string, Highlight[]>>(`ap-highlights:${initial.attemptId}`, {});
  const [timerHidden, setTimerHidden] = usePref("ap-timer-hidden", false);
  const [lineReader, setLineReader] = usePref("ap-line-reader", false);
  // Answer eliminator: crossed-out choices are kept in this browser for the attempt.
  const [eliminator, setEliminator] = usePref("ap-eliminator", false);
  const [crossed, setCrossed] = usePref<Record<string, string[]>>(`ap-crossed:${initial.attemptId}`, {});
  const toggleCross = (questionId: string, letter: string) => {
    const list = crossed[questionId] ?? [];
    setCrossed({ ...crossed, [questionId]: list.includes(letter) ? list.filter((l) => l !== letter) : [...list, letter] });
  };
  const [panel, setPanel] = useState<"notes" | "ref" | null>(null);
  const [calcOpen, setCalcOpen] = useState(false);
  const [reviewing, setReviewing] = useState(false);
  const pendingKey = `ap-pending:${initial.attemptId}`;
  const pending = useRef<Pending>(store.get<Pending>(pendingKey, {}));
  const warned = useRef(new Set<number>());
  const closing = useRef(false);

  const apply = useCallback((next: RunnerState) => {
    setState(next);
    setOffset(new Date(next.serverNow).getTime() - Date.now());
    // Unsent local changes win over what the server had (they are newer).
    const merged: Record<string, Answer> = { ...next.answers };
    for (const [id, p] of Object.entries(pending.current)) {
      if (!next.questions.some((q) => q.id === id)) continue;
      merged[id] = { response: p.response !== undefined ? p.response : merged[id]?.response ?? null, flagged: p.flagged ?? merged[id]?.flagged ?? false };
    }
    setAnswers(merged);
    warned.current = new Set();
    if (next.status !== "IN_PROGRESS") {
      store.set(pendingKey, {});
      router.replace(doneHref ?? `${AP_HOME}/sonuc/${next.attemptId}`);
    }
  }, [doneHref, pendingKey, router]);

  // Questions of a closed section are no longer accepted; drop their unsent changes.
  const pendingList = useCallback(() => Object.entries(pending.current).filter(([id]) => state.questions.some((q) => q.id === id)).map(([questionId, p]) => ({ questionId, ...p })), [state.questions]);

  const flush = useCallback(async () => {
    const list = pendingList();
    if (!list.length) return true;
    if (typeof navigator !== "undefined" && !navigator.onLine) {
      setSaveState("offline");
      return false;
    }
    setSaveState("saving");
    const sent = { ...pending.current };
    try {
      const r = await api.save(state.attemptId, list);
      if (!r.ok) {
        setSaveState("error");
        setError(r.message ?? "Kaydedilemedi.");
        return false;
      }
      for (const [id, p] of Object.entries(sent)) if (JSON.stringify(pending.current[id]) === JSON.stringify(p)) delete pending.current[id];
      store.set(pendingKey, pending.current);
      setSaveState(Object.keys(pending.current).length ? "saving" : "saved");
      return true;
    } catch {
      setSaveState("offline");
      return false;
    }
  }, [api, pendingKey, pendingList, state.attemptId]);

  const change = (questionId: string, patch: { response?: string | null; flagged?: boolean }) => {
    setAnswers((a) => ({ ...a, [questionId]: { response: patch.response !== undefined ? patch.response : a[questionId]?.response ?? null, flagged: patch.flagged ?? a[questionId]?.flagged ?? false } }));
    pending.current[questionId] = { ...pending.current[questionId], ...patch };
    store.set(pendingKey, pending.current);
    setSaveState("saving");
  };

  // Autosave: shortly after a change, and every few seconds.
  useEffect(() => {
    const t = setInterval(() => void flush(), AP_AUTOSAVE_MS);
    const online = () => void flush();
    window.addEventListener("online", online);
    return () => {
      clearInterval(t);
      window.removeEventListener("online", online);
    };
  }, [flush]);
  useEffect(() => {
    if (saveState !== "saving") return;
    const t = setTimeout(() => void flush(), 1200);
    return () => clearTimeout(t);
  }, [answers, flush, saveState]);

  // Resume with any changes this browser had not sent yet.
  useEffect(() => {
    if (Object.keys(pending.current).length) apply(initial);
  }, [apply, initial]);

  // Leaving the tab is only noted for the teacher.
  useEffect(() => {
    const hidden = () => {
      if (document.visibilityState === "hidden") {
        void flush();
        void api.tab(state.attemptId);
      }
    };
    document.addEventListener("visibilitychange", hidden);
    return () => document.removeEventListener("visibilitychange", hidden);
  }, [api, flush, state.attemptId]);

  const endsAt = state.sectionEndsAt ? new Date(state.sectionEndsAt).getTime() : null;
  const left = endsAt ? endsAt - (now + offset) : null;
  const breakEnds = !state.sectionEndsAt && state.breakEndsAt ? new Date(state.breakEndsAt).getTime() : null;
  const breakLeft = breakEnds ? Math.max(0, breakEnds - (now + offset)) : null;

  const run = useCallback(async (step: () => Promise<RunnerResult>) => {
    setBusy(true);
    setError(null);
    try {
      const r = await step();
      if (r.ok) {
        apply(r.state);
        setCurrent(0);
        setReviewing(false);
        setConfirm(null);
      } else setError(r.message);
    } catch {
      setError("No connection. Try again when you are back online; your answers are kept in this browser.");
    } finally {
      setBusy(false);
      closing.current = false;
    }
  }, [apply]);

  // The clock: warnings at 5 and 1 minutes; at zero the section closes (the server enforces it too).
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(t);
  }, []);
  useEffect(() => {
    if (left === null) return;
    for (const m of AP_WARNINGS_MIN) {
      if (left <= m * 60_000 && left > (m - 1) * 60_000 && !warned.current.has(m)) {
        warned.current.add(m);
        setNotice(`${m} minute${m === 1 ? "" : "s"} left in this section.`);
      }
    }
    if (left <= 0 && !closing.current && !busy) {
      closing.current = true;
      void run(() => api.finishSection(state.attemptId, pendingList()));
    }
  }, [api, busy, left, pendingList, run, state.attemptId]);

  // When a timed break ends, the server has started the next section: load it.
  useEffect(() => {
    if (breakLeft !== 0 || closing.current || busy) return;
    closing.current = true;
    void run(() => api.refresh(state.attemptId));
  }, [api, breakLeft, busy, run, state.attemptId]);

  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => setNotice(null), 8000);
    return () => clearTimeout(t);
  }, [notice]);

  const questions = state.questions;
  const q = questions[current];
  const hasStimulus = Boolean(q?.stimulus || q?.stimulusImage);
  const section = state.sections[state.sectionIndex];
  const isLast = state.sectionIndex >= state.sections.length - 1;
  const answered = (id: string) => Boolean(answers[id]?.response?.trim());
  const unanswered = questions.filter((x) => !answered(x.id)).length;

  // Keyboard: Alt+→ / Alt+← move between questions, Alt+F flags.
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (!e.altKey || !q) return;
      if (e.key === "ArrowRight") setCurrent((c) => Math.min(c + 1, questions.length - 1));
      else if (e.key === "ArrowLeft") setCurrent((c) => Math.max(c - 1, 0));
      else if (e.key.toLowerCase() === "f") change(q.id, { flagged: !answers[q.id]?.flagged });
      else return;
      e.preventDefault();
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  });

  const frame = contrast ? "bg-black text-yellow-200" : "bg-[color:var(--canvas)] text-[color:var(--foreground)]";
  const card = contrast ? "border-yellow-200 bg-black" : "border-[color:var(--border)] bg-[color:var(--surface)]";
  const font = { fontSize: `${textSize}rem` };

  return (
    <div lang="en" className={`fixed inset-0 z-[70] flex flex-col overflow-hidden ${frame}`} style={contrast ? undefined : EXAM_THEME} data-contrast={contrast || undefined}>
      <header className={`flex flex-wrap items-center gap-3 border-b px-4 py-2.5 ${card}`}>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-black">{state.mockTitle}</p>
          <p className="truncate text-xs opacity-75">{section ? `Section ${state.sectionIndex + 1} of ${state.sections.length}: ${section.title}` : ""}</p>
        </div>
        <span aria-live="polite" className="flex items-center gap-1 text-xs font-semibold opacity-80">
          {saveState === "offline" ? <><WifiOff size={14} aria-hidden="true" /> Offline: will save when reconnected</> : saveState === "saving" ? "Saving…" : saveState === "error" ? "Not saved" : "Saved"}
        </span>
        {left !== null ? (
          <div className="flex items-center gap-1.5">
            {/* The timer can be hidden; it comes back by itself for the last 5 minutes. */}
            {timerHidden && left >= 300_000 ? (
              <span className="flex items-center gap-1 rounded-lg px-3 py-1 text-sm font-bold opacity-70"><Clock size={16} aria-hidden="true" /> Timer hidden</span>
            ) : (
              <span role="timer" aria-label={`Time remaining ${formatClock(left)}`} className={`rounded-lg px-3 py-1 font-mono text-lg font-black tabular-nums ${left < 60_000 ? "bg-red-600 text-white" : left < 300_000 ? "bg-amber-300 text-black" : contrast ? "border border-yellow-200" : "bg-slate-100 text-slate-900"}`}>
                {formatClock(left)}
              </span>
            )}
            {left >= 300_000 ? (
              <button type="button" onClick={() => setTimerHidden(!timerHidden)} aria-pressed={timerHidden} className="rounded-lg border px-2 py-1 text-xs font-bold focus-ring">{timerHidden ? "Show" : "Hide"}</button>
            ) : null}
          </div>
        ) : null}
        <div className="flex items-center gap-1">
          <button type="button" onClick={() => { const v = textSize >= 1.5 ? 1 : +(textSize + 0.25).toFixed(2); setTextSize(v); }} aria-label={`Text size (${Math.round(textSize * 100)}%)`} className="rounded-lg p-2 hover:bg-black/10 focus-ring"><Type size={18} aria-hidden="true" /></button>
          <button type="button" onClick={() => { setContrast(!contrast); }} aria-pressed={contrast} aria-label="High contrast" className="rounded-lg p-2 hover:bg-black/10 focus-ring"><Contrast size={18} aria-hidden="true" /></button>
          <button type="button" onClick={() => setLineReader(!lineReader)} aria-pressed={lineReader} aria-label="Line reader" title="Line reader (Alt+↑ / Alt+↓ to move)" className="rounded-lg p-2 hover:bg-black/10 focus-ring"><ScanLine size={18} aria-hidden="true" /></button>
          {state.reference ? <button type="button" onClick={() => setPanel(panel === "ref" ? null : "ref")} aria-pressed={panel === "ref"} aria-label="Reference sheet" title="Reference" className="rounded-lg p-2 hover:bg-black/10 focus-ring"><BookOpen size={18} aria-hidden="true" /></button> : null}
          {state.calculator ? <button type="button" onClick={() => setCalcOpen(!calcOpen)} aria-pressed={calcOpen} aria-label="Calculator" className="rounded-lg p-2 hover:bg-black/10 focus-ring"><Calculator size={18} aria-hidden="true" /></button> : null}
          {state.scratchNotes ? <button type="button" onClick={() => setPanel(panel === "notes" ? null : "notes")} aria-pressed={panel === "notes"} aria-label="Scratch notes" className="rounded-lg p-2 hover:bg-black/10 focus-ring"><NotebookPen size={18} aria-hidden="true" /></button> : null}
        </div>
        {state.sectionEndsAt ? (
          <button type="button" disabled={busy} onClick={() => setConfirm("submit")} className="rounded-lg bg-[color:var(--brand)] px-4 py-2 text-sm font-black text-white disabled:opacity-60">Submit exam</button>
        ) : null}
      </header>

      {banner}
      {notice ? <p role="alert" className="bg-amber-300 px-4 py-2 text-center text-sm font-black text-black">{notice}</p> : null}
      {error ? <p role="alert" className="bg-red-600 px-4 py-2 text-center text-sm font-bold text-white">{error}</p> : null}

      {!state.sectionEndsAt ? (
        // The break screen between sections.
        <main className="flex flex-1 items-center justify-center overflow-auto p-6" style={font}>
          <div className={`max-w-xl rounded-2xl border p-6 ${card}`}>
            <h1 className="text-xl font-black">Break</h1>
            {breakLeft !== null ? (
              <p role="timer" aria-label={`Break time remaining ${formatClock(breakLeft)}`} className="mt-3 font-mono text-4xl font-black tabular-nums">{formatClock(breakLeft)}</p>
            ) : null}
            <p className="mt-2 opacity-80">
              Section {state.sectionIndex} is closed; its answers can no longer be changed.{" "}
              {breakLeft !== null ? "The next section starts by itself when the break ends, or you can resume now." : "Start the next section when you are ready. The timer starts when you begin."}
            </p>
            {section ? (
              <div className="mt-4">
                <p className="font-bold">Section {state.sectionIndex + 1}: {section.title} · {section.minutes} min</p>
                {section.directions ? <p className="mt-1 whitespace-pre-line text-sm opacity-80">{section.directions}</p> : null}
              </div>
            ) : null}
            <button type="button" disabled={busy} onClick={() => void run(() => api.startNextSection(state.attemptId))} className="mt-5 rounded-lg bg-[color:var(--brand)] px-5 py-2.5 font-black text-white disabled:opacity-60">{breakLeft !== null ? "Resume testing" : "Start next section"}</button>
          </div>
        </main>
      ) : (
        <div className="flex min-h-0 flex-1 flex-col md:flex-row">
          <nav aria-label="Questions" className={`shrink-0 overflow-auto border-b p-3 md:w-56 md:border-b-0 md:border-r ${card}`}>
            {section?.directions ? <details className="mb-3 text-xs"><summary className="cursor-pointer font-bold">Section directions</summary><p className="mt-1 whitespace-pre-line opacity-80">{section.directions}</p></details> : null}
            <p className="mb-2 text-xs opacity-75">{questions.length - unanswered} answered · {unanswered} unanswered · {questions.filter((x) => answers[x.id]?.flagged).length} flagged</p>
            <ol className="grid grid-cols-6 gap-1.5 md:grid-cols-4">
              {questions.map((x, i) => {
                const a = answered(x.id);
                const f = answers[x.id]?.flagged;
                return (
                  <li key={x.id}>
                    <button
                      type="button"
                      onClick={() => {
                        setCurrent(i);
                        setReviewing(false);
                      }}
                      aria-current={i === current && !reviewing ? "step" : undefined}
                      aria-label={`Question ${i + 1}: ${a ? "answered" : "unanswered"}${f ? ", flagged" : ""}`}
                      className={`relative h-9 w-full rounded-md border text-sm font-bold focus-ring ${i === current ? "ring-2 ring-[color:var(--brand)]" : ""} ${a ? (contrast ? "bg-yellow-200 text-black" : "bg-[color:var(--brand)] text-white") : ""}`}
                    >
                      {i + 1}
                      {f ? <Flag size={10} aria-hidden="true" className="absolute right-0.5 top-0.5 fill-amber-400 text-amber-500" /> : null}
                    </button>
                  </li>
                );
              })}
            </ol>
            <button type="button" disabled={busy} onClick={() => setReviewing(true)} className="mt-4 w-full rounded-lg border px-3 py-2 text-xs font-bold disabled:opacity-60">Review section</button>
          </nav>

          <main className="min-h-0 flex-1 overflow-auto p-4 sm:p-6" style={font}>
            {reviewing ? (
              // Check your work: every question of the section, with its state; pick one to go back.
              <section aria-labelledby="review-title" className={`mx-auto max-w-3xl rounded-2xl border p-6 ${card}`}>
                <h1 id="review-title" className="text-xl font-black">Check your work</h1>
                <p className="mt-1 text-sm opacity-80">
                  Section {state.sectionIndex + 1}: {section?.title}. Select a question to go back to it. When you finish the section, its answers lock.
                </p>
                <p className="mt-3 flex flex-wrap gap-4 text-xs font-semibold">
                  <span className="flex items-center gap-1.5"><span className={`inline-block size-3.5 rounded ${contrast ? "bg-yellow-200" : "bg-[color:var(--brand)]"}`} /> Answered ({questions.length - unanswered})</span>
                  <span className="flex items-center gap-1.5"><span className="inline-block size-3.5 rounded border-2 border-dashed" /> Unanswered ({unanswered})</span>
                  <span className="flex items-center gap-1.5"><Flag size={13} aria-hidden="true" className="fill-amber-400 text-amber-500" /> For review ({questions.filter((x) => answers[x.id]?.flagged).length})</span>
                </p>
                <ol className="mt-5 grid grid-cols-5 gap-2 sm:grid-cols-8">
                  {questions.map((x, i) => {
                    const a = answered(x.id);
                    const f = answers[x.id]?.flagged;
                    return (
                      <li key={x.id}>
                        <button
                          type="button"
                          onClick={() => {
                            setCurrent(i);
                            setReviewing(false);
                          }}
                          aria-label={`Question ${i + 1}: ${a ? "answered" : "unanswered"}${f ? ", flagged for review" : ""}`}
                          className={`relative h-11 w-full rounded-lg text-sm font-black focus-ring ${a ? (contrast ? "bg-yellow-200 text-black" : "bg-[color:var(--brand)] text-white") : "border-2 border-dashed"}`}
                        >
                          {i + 1}
                          {f ? <Flag size={12} aria-hidden="true" className="absolute right-1 top-1 fill-amber-400 text-amber-500" /> : null}
                        </button>
                      </li>
                    );
                  })}
                </ol>
                <div className="mt-6 flex flex-wrap justify-between gap-3">
                  <button type="button" onClick={() => setReviewing(false)} className="flex items-center gap-1 rounded-lg border px-4 py-2 text-sm font-bold"><ChevronLeft size={16} aria-hidden="true" /> Back to questions</button>
                  <button type="button" disabled={busy} onClick={() => setConfirm("section")} className="rounded-lg bg-[color:var(--brand)] px-4 py-2 text-sm font-black text-white disabled:opacity-60">{isLast ? "Finish and submit" : "Finish this section"}</button>
                </div>
              </section>
            ) : q ? (
              <div className={hasStimulus ? "mx-auto grid max-w-[1400px] gap-4 lg:grid-cols-2" : ""}>
              {hasStimulus ? (
                // Split screen: the passage or source on the left, the question on the right.
                <section aria-label="Passage" className={`rounded-2xl border p-5 lg:max-h-[calc(100dvh-170px)] lg:overflow-auto ${card}`}>
                  {q.stimulus ? <Highlightable label="Passage text" text={q.stimulus} highlights={highlights[`${q.id}:stimulus`] ?? []} onChange={(list) => setHighlights({ ...highlights, [`${q.id}:stimulus`]: list })} /> : null}
                  {q.stimulusImage ? <ApImage image={q.stimulusImage} className={q.stimulus ? "mt-4" : ""} /> : null}
                </section>
              ) : null}
              <article aria-labelledby={`q-${q.id}`} className={`${hasStimulus ? "" : "mx-auto max-w-3xl "}rounded-2xl border p-5 ${card}`}>
                <div className="flex items-center justify-between gap-3">
                  <h1 id={`q-${q.id}`} className="text-sm font-black">Question {current + 1} of {questions.length} <span className="font-semibold opacity-70">· {q.marks} {q.marks === 1 ? "mark" : "marks"}</span></h1>
                  <div className="flex flex-wrap items-center gap-2">
                  {state.textToSpeech ? <ReadAloud contrast={contrast} text={[q.stimulus, q.prompt, ...q.choices.map((c, i) => `${"ABCDEF"[i]}. ${c}`)].filter(Boolean).join(". ")} /> : null}
                  <button type="button" onClick={() => change(q.id, { flagged: !answers[q.id]?.flagged })} aria-pressed={Boolean(answers[q.id]?.flagged)} className="flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-bold focus-ring">
                    <Flag size={14} aria-hidden="true" className={answers[q.id]?.flagged ? "fill-amber-400 text-amber-500" : ""} /> {answers[q.id]?.flagged ? "Flagged" : "Flag for review"}
                  </button>
                  </div>
                </div>
                <Highlightable className="mt-4" label="Question text" text={q.prompt} highlights={highlights[`${q.id}:prompt`] ?? []} onChange={(list) => setHighlights({ ...highlights, [`${q.id}:prompt`]: list })} />
                {q.image ? <ApImage image={q.image} className="mt-4" /> : null}
                {q.type === "MCQ" ? (
                  <>
                  <div className="mt-4 flex justify-end">
                    <button type="button" onClick={() => setEliminator(!eliminator)} aria-pressed={eliminator} className={`flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-bold focus-ring ${eliminator ? (contrast ? "bg-yellow-200 text-black" : "bg-[color:var(--brand)] text-white") : ""}`}>
                      <span className="line-through decoration-2">ABC</span> Answer eliminator
                    </button>
                  </div>
                  <fieldset className="mt-5 space-y-2">
                    <legend className="sr-only">Choose one answer</legend>
                    {choiceLetters(q.choices.length).map((letter, i) => {
                      const on = answers[q.id]?.response === letter;
                      const out = (crossed[q.id] ?? []).includes(letter);
                      return (
                        <div key={letter} className="flex items-stretch gap-2">
                          <label className={`flex flex-1 cursor-pointer items-start gap-3 rounded-xl border p-3 ${on ? (contrast ? "border-yellow-200 bg-yellow-200/20" : "border-[color:var(--brand)] bg-[color:var(--brand-soft)]") : ""} ${out ? "opacity-50" : ""}`}>
                            <input
                              type="radio"
                              name={`q-${q.id}`}
                              value={letter}
                              checked={on}
                              onChange={() => {
                                // Choosing a crossed-out answer brings it back.
                                if (out) toggleCross(q.id, letter);
                                change(q.id, { response: letter });
                              }}
                              className="mt-1"
                            />
                            <span className={out ? "line-through" : ""}><b>{letter})</b> {q.choices[i]}</span>
                            {out ? <span className="sr-only"> (crossed out)</span> : null}
                          </label>
                          {eliminator ? (
                            <button
                              type="button"
                              onClick={() => {
                                if (!out && on) change(q.id, { response: null });
                                toggleCross(q.id, letter);
                              }}
                              aria-label={out ? `Undo cross-out of choice ${letter}` : `Cross out choice ${letter}`}
                              className={`w-16 shrink-0 rounded-xl border text-xs font-bold focus-ring ${out ? "underline" : ""}`}
                            >
                              {out ? "Undo" : <span className="line-through decoration-2">{letter}</span>}
                            </button>
                          ) : null}
                        </div>
                      );
                    })}
                    {answers[q.id]?.response ? <button type="button" onClick={() => change(q.id, { response: null })} className="text-xs font-bold underline">Clear selection</button> : null}
                  </fieldset>
                  </>
                ) : (
                  <div className="mt-5">
                    <label htmlFor={`frq-${q.id}`} className="sr-only">Your answer</label>
                    <textarea
                      id={`frq-${q.id}`}
                      rows={12}
                      value={answers[q.id]?.response ?? ""}
                      onChange={(e) => {
                        const text = e.target.value;
                        if (q.wordLimit && wordCount(text) > q.wordLimit) return;
                        change(q.id, { response: text });
                      }}
                      aria-describedby={`wc-${q.id}`}
                      className={`w-full rounded-xl border p-3 leading-relaxed ${contrast ? "border-yellow-200 bg-black text-yellow-100" : "bg-white text-slate-900"}`}
                      style={font}
                    />
                    <p id={`wc-${q.id}`} className="mt-1 text-xs opacity-75">{wordCount(answers[q.id]?.response ?? "")}{q.wordLimit ? ` / ${q.wordLimit}` : ""} words</p>
                  </div>
                )}
                <div className="mt-6 flex justify-between gap-3">
                  <button type="button" disabled={current === 0} onClick={() => setCurrent(current - 1)} className="flex items-center gap-1 rounded-lg border px-3 py-2 text-sm font-bold disabled:opacity-40"><ChevronLeft size={16} aria-hidden="true" /> Back</button>
                  {current >= questions.length - 1 ? (
                    <button type="button" onClick={() => setReviewing(true)} className="flex items-center gap-1 rounded-lg border px-3 py-2 text-sm font-bold">Review section <ChevronRight size={16} aria-hidden="true" /></button>
                  ) : (
                    <button type="button" onClick={() => setCurrent(current + 1)} className="flex items-center gap-1 rounded-lg border px-3 py-2 text-sm font-bold">Next <ChevronRight size={16} aria-hidden="true" /></button>
                  )}
                </div>
              </article>
              </div>
            ) : null}
            <p className="mx-auto mt-4 max-w-3xl text-center text-[11px] opacity-60">{AP_PRACTICE_LABEL} Shortcuts: Alt+← / Alt+→ move between questions, Alt+F flags, Alt+↑ / Alt+↓ move the line reader.</p>
          </main>

          {lineReader ? <LineReader contrast={contrast} /> : null}
          {calcOpen ? <CalculatorWindow contrast={contrast} onClose={() => setCalcOpen(false)} /> : null}
          {panel ? (
            <aside aria-label={PANEL_NAME[panel]} className={`w-full shrink-0 border-t p-3 md:border-l md:border-t-0 ${panel === "ref" ? "md:w-[420px]" : "md:w-72"} ${card}`}>
              <div className="mb-2 flex items-center justify-between"><p className="text-sm font-black">{PANEL_NAME[panel]}</p><button type="button" onClick={() => setPanel(null)} aria-label="Close" className="rounded p-1 focus-ring"><X size={16} aria-hidden="true" /></button></div>
              {panel === "ref" && state.reference ? <ReferencePanel reference={state.reference} /> : <NotesPanel attemptId={state.attemptId} contrast={contrast} />}
            </aside>
          ) : null}
        </div>
      )}

      {confirm ? (
        <div role="dialog" aria-modal="true" aria-labelledby="ap-confirm" className="fixed inset-0 z-[80] flex items-center justify-center bg-black/50 p-4">
          <div className={`w-full max-w-md rounded-2xl border p-5 ${card}`}>
            <h2 id="ap-confirm" className="text-lg font-black">{confirm === "submit" || isLast ? "Submit the exam?" : "Finish this section?"}</h2>
            <p className="mt-2 text-sm opacity-80">
              {unanswered ? `${unanswered} question${unanswered === 1 ? " is" : "s are"} unanswered in this section. ` : ""}
              {confirm === "submit" || isLast ? "After you submit, no answers can be changed; any remaining sections count as unanswered." : "This section will lock and its answers cannot be changed."}
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button type="button" autoFocus onClick={() => setConfirm(null)} className="rounded-lg border px-4 py-2 text-sm font-bold">Cancel</button>
              <button
                type="button"
                disabled={busy}
                onClick={() => void run(() => (confirm === "submit" ? api.submit(state.attemptId, pendingList()) : api.finishSection(state.attemptId, pendingList())))}
                className="rounded-lg bg-[color:var(--brand)] px-4 py-2 text-sm font-black text-white disabled:opacity-60"
              >
                {confirm === "submit" || isLast ? "Yes, submit" : "Yes, finish"}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function ReferencePanel({ reference }: { reference: NonNullable<RunnerState["reference"]> }) {
  return (
    <div className="max-h-[70dvh] overflow-auto">
      {reference.text ? <pre className="whitespace-pre-wrap font-mono text-sm leading-relaxed">{reference.text}</pre> : null}
      {reference.image ? <ApImage image={reference.image} className={reference.text ? "mt-3" : ""} /> : null}
    </div>
  );
}

/** Notes stay in this browser only; they are never sent or marked. */
function NotesPanel({ attemptId, contrast }: { attemptId: string; contrast: boolean }) {
  const key = `ap-notes:${attemptId}`;
  // Only rendered after a click, so reading the browser's copy on the first render is safe.
  const [text, setText] = useState(() => store.get(key, ""));
  return (
    <div>
      <label htmlFor="ap-notes" className="sr-only">Scratch notes</label>
      <textarea id="ap-notes" rows={14} value={text} onChange={(e) => { setText(e.target.value); store.set(key, e.target.value); }} className={`w-full rounded-lg border p-2 text-sm ${contrast ? "border-yellow-200 bg-black" : "bg-white text-slate-900"}`} />
      <p className="mt-1 text-[11px] opacity-70">Notes stay in this browser only; they are not sent to your teacher.</p>
    </div>
  );
}

