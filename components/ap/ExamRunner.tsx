"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { Accessibility, Bookmark, Calculator, ChevronDown, ChevronUp, Clock, Coffee, HelpCircle, Highlighter, Keyboard, MapPin, MoreVertical, NotebookPen, ScanLine, Sigma, TriangleAlert, WifiOff, X } from "lucide-react";
import {
  apFinishSectionAction,
  apLogAction,
  apRunnerStateAction,
  apSaveAction,
  apStartNextSectionAction,
  apSubmitAction,
  apTabAction,
  apHeartbeatAction,
  apViolationAction,
  apPointerAction,
} from "@/app/actions/ap";
import { type Highlight, plainText, spokenText, AP_AUTOSAVE_MS, AP_HOME, AP_PRACTICE_LABEL, AP_WARNINGS_MIN, choiceLetters, formatClock, wordCount } from "@/lib/ap";
import type { AnswerInput, ClassExamInfo, PointerInput, RunnerState } from "@/server/services/ap.service";
import { ApImage } from "@/components/ap/ApMedia";
import { Highlightable } from "@/components/ap/Highlightable";
import { CalculatorWindow } from "@/components/ap/CalculatorWindow";
import { LineReader } from "@/components/ap/LineReader";
import { ReadAloud } from "@/components/ap/ReadAloud";
import { RichText } from "@/components/ap/RichText";
import { t } from "@/lib/i18n";
import { useLocale } from "@/components/i18n/LocaleProvider";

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
const PANEL_NAME = { notes: "Scratch notes", ref: "Reference", hl: "Highlights & Notes", help: "Help", shortcuts: "Shortcuts", assist: "Assistive Technology" } as const;
const PANEL_NAME_TR: Record<keyof typeof PANEL_NAME, string> = { notes: "Karalama notları", ref: "Formül sayfası", hl: "Vurgular ve notlar", help: "Yardım", shortcuts: "Kısayollar", assist: "Erişilebilirlik araçları" };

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
  // Dark mode recolours grey and white utility classes through these tokens; pin them to light too.
  "--background": "#ffffff",
  "--surface-raised": "#f1f5f9",
  "--border-strong": "#94a3b8",
  "--muted": "#4b5563",
  "--brand-ink": "#1d4ed8",
  "--accent": "#1d4ed8",
  "--on-accent": "#ffffff",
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
  log: (attemptId: string, kind: "unscheduled-break" | "resume" | "exit") => Promise<void>;
  /** Class exams only (the browser-only preview leaves these out). */
  heartbeat?: (attemptId: string, currentQuestion: number) => Promise<{ status: string; sectionEndsAt: string | null; classExam: ClassExamInfo | null }>;
  violation?: (attemptId: string, kind: "fullscreen" | "blocked" | "focus") => Promise<void>;
  pointer?: (attemptId: string, input: PointerInput) => Promise<{ watched: boolean }>;
};

const SERVER_API: RunnerApi = {
  save: apSaveAction,
  finishSection: apFinishSectionAction,
  startNextSection: apStartNextSectionAction,
  submit: apSubmitAction,
  refresh: apRunnerStateAction,
  tab: apTabAction,
  log: apLogAction,
  heartbeat: apHeartbeatAction,
  violation: apViolationAction,
  pointer: apPointerAction,
};

/** `api` and `doneHref` are replaced by the test preview, which runs entirely in the browser. */
export function ExamRunner({ initial, api = SERVER_API, doneHref, banner }: { initial: RunnerState; api?: RunnerApi; doneHref?: string; banner?: React.ReactNode }) {
  const locale = useLocale();
  const L = useCallback((tr: string, en: string) => t(locale, tr, en), [locale]);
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
  const [panel, setPanel] = useState<keyof typeof PANEL_NAME | null>(null);
  const [menu, setMenu] = useState<"more" | "directions" | null>(null);
  const [navOpen, setNavOpen] = useState(false);
  const [confirmMore, setConfirmMore] = useState<"break" | "exit" | null>(null);
  const [onBreak, setOnBreak] = useState(false);
  const [calcOpen, setCalcOpen] = useState(false);
  const [reviewing, setReviewing] = useState(false);
  const pendingKey = `ap-pending:${initial.attemptId}`;
  const pending = useRef<Pending>(store.get<Pending>(pendingKey, {}));
  const warned = useRef(new Set<number>());
  const closing = useRef(false);
  const [classExam, setClassExam] = useState<ClassExamInfo | null>(initial.classExam ?? null);
  const [seenNotice, setSeenNotice] = useState<string | null>(null);
  // Class exams: the warning box (a safety warning, or a private warning from the teacher).
  const [alertBox, setAlertBox] = useState<{ kind: "fullscreen" | "blocked" | "focus" | "teacher"; text?: string } | null>(null);
  const [warnCount, setWarnCount] = useState(0);
  const [seenAlert, setSeenAlert] = useState<string | null>(initial.classExam?.alertAt ?? null);
  // A new private warning from the teacher opens the box, once per warning.
  if (classExam?.alert && classExam.alertAt && classExam.alertAt !== seenAlert) {
    setSeenAlert(classExam.alertAt);
    setAlertBox({ kind: "teacher", text: classExam.alert });
  }

  const apply = useCallback((next: RunnerState) => {
    setState(next);
    setClassExam(next.classExam ?? null);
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
        setError(r.message ?? L("Kaydedilemedi.", "Couldn’t save."));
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
  }, [api, pendingKey, pendingList, state.attemptId, L]);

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
        // Class exams: the warning box is waiting when the student comes back.
        if (initial.classExam) {
          setWarnCount((n) => n + 1);
          setAlertBox((cur) => (cur?.kind === "teacher" ? cur : { kind: "focus" }));
        }
      }
    };
    document.addEventListener("visibilitychange", hidden);
    return () => document.removeEventListener("visibilitychange", hidden);
  }, [api, flush, state.attemptId]);

  // Class exams: check in every few seconds (online, question on screen) and pick up the teacher's
  // changes: added time, the end of the exam, a message for everyone.
  const currentRef = useRef(0);
  const sectionEndsRef = useRef(state.sectionEndsAt);
  useEffect(() => {
    currentRef.current = current;
    sectionEndsRef.current = state.sectionEndsAt;
  }, [current, state.sectionEndsAt]);
  useEffect(() => {
    if (!initial.classExam || !api.heartbeat) return;
    const beat = async () => {
      const r = await api.heartbeat!(state.attemptId, currentRef.current + 1).catch(() => null);
      if (!r) return;
      setClassExam(r.classExam);
      if (r.status !== "IN_PROGRESS" || r.sectionEndsAt !== sectionEndsRef.current) {
        const next = await api.refresh(state.attemptId).catch(() => null);
        if (next?.ok) apply(next.state);
      }
    };
    void beat();
    const t = setInterval(() => void beat(), 5_000);
    return () => clearInterval(t);
  }, [api, apply, initial.classExam, state.attemptId]);
  // Class exams: every safety warning is reported to the teacher and shown to the student in a box
  // they must close, which also brings the exam back to full screen.
  useEffect(() => {
    if (!initial.classExam || !api.violation) return;
    const onViolation = (e: Event) => {
      const kind = (e as CustomEvent<"fullscreen" | "blocked" | "focus">).detail;
      void api.violation!(state.attemptId, kind).catch(() => undefined);
      setWarnCount((n) => n + 1);
      setAlertBox((cur) => (cur?.kind === "teacher" ? cur : { kind }));
    };
    window.addEventListener("exam-violation", onViolation);
    return () => window.removeEventListener("exam-violation", onViolation);
  }, [api, initial.classExam, state.attemptId]);

  // While the teacher is watching this student, send the pointer (as a share of the window) and
  // the part of the exam under it once a second. Nothing is sent when nobody is watching.
  const watched = Boolean(classExam?.watched);
  useEffect(() => {
    if (!watched || !api.pointer) return;
    let points: { x: number; y: number; t: number }[] = [];
    let last = 0;
    let lastXY = { x: 0, y: 0 };
    const started = Date.now();
    const onMove = (e: PointerEvent) => {
      const now = Date.now();
      if (now - last < 80) return;
      last = now;
      lastXY = { x: e.clientX, y: e.clientY };
      points.push({ x: e.clientX / window.innerWidth, y: e.clientY / window.innerHeight, t: now - started });
      if (points.length > 40) points = points.slice(-40);
    };
    const zoneAt = () => (document.elementFromPoint(lastXY.x, lastXY.y)?.closest<HTMLElement>("[data-zone]")?.dataset.zone ?? null);
    const send = async () => {
      const batch = points;
      points = [];
      const r = await api.pointer!(state.attemptId, { vw: window.innerWidth, vh: window.innerHeight, q: currentRef.current + 1, over: zoneAt(), points: batch.length ? batch : [{ x: lastXY.x / window.innerWidth, y: lastXY.y / window.innerHeight, t: Date.now() - started }] }).catch(() => null);
      if (r && !r.watched) setClassExam((c) => (c ? { ...c, watched: false } : c));
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    const t = setInterval(() => void send(), 1000);
    return () => {
      window.removeEventListener("pointermove", onMove);
      clearInterval(t);
    };
  }, [api, state.attemptId, watched]);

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
      setError(L("Bağlantı yok. İnternet geri geldiğinde tekrar deneyin; cevaplarınız bu tarayıcıda saklanıyor.", "No connection. Try again when you are back online; your answers are kept in this browser."));
    } finally {
      setBusy(false);
      closing.current = false;
    }
  }, [apply, L]);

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
        setNotice(L(`Bu bölümde ${m} dakika kaldı.`, `${m} minute${m === 1 ? "" : "s"} left in this section.`));
      }
    }
    if (left <= 0 && !closing.current && !busy) {
      closing.current = true;
      void run(() => api.finishSection(state.attemptId, pendingList()));
    }
  }, [api, busy, left, pendingList, run, state.attemptId, L]);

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
      if (e.key === "Escape") {
        setMenu(null);
        setNavOpen(false);
        return;
      }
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

  const frame = contrast ? "bg-black text-yellow-200" : "bg-[color:var(--surface)] text-[color:var(--foreground)]";
  const card = contrast ? "border-yellow-200 bg-black" : "border-[color:var(--border)] bg-[color:var(--surface)]";
  const bar = contrast ? "border-yellow-200 bg-black" : "border-[color:var(--border)] bg-[#e8eefb]";
  const font = { fontSize: `${textSize}rem` };
  const inSection = Boolean(state.sectionEndsAt);
  const flaggedCount = questions.filter((x) => answers[x.id]?.flagged).length;
  const goTo = (i: number) => {
    setCurrent(i);
    setReviewing(false);
    setNavOpen(false);
  };
  const hlFor = (id: string) => [...(highlights[`${id}:stimulus`] ?? []).map((h) => ({ ...h, field: "stimulus" as const })), ...(highlights[`${id}:prompt`] ?? []).map((h) => ({ ...h, field: "prompt" as const }))];
  const exit = async () => {
    await flush();
    await api.log(state.attemptId, "exit").catch(() => undefined);
    router.push(doneHref ?? AP_HOME);
  };

  return (
    <div lang="en" className={`fixed inset-0 z-[70] flex flex-col overflow-hidden ${frame}`} style={contrast ? undefined : EXAM_THEME} data-contrast={contrast || undefined}>
      {/* Top bar: section and directions · timer · tools */}
      <header data-zone="tools" className={`relative grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 border-b-2 border-dashed px-3 py-2 sm:px-5 ${bar}`}>
        <div className="min-w-0">
          <p className="truncate text-base font-black sm:text-lg">{section ? L(`Bölüm ${state.sectionIndex + 1}: ${section.title}`, `Section ${state.sectionIndex + 1}: ${section.title}`) : state.mockTitle}</p>
          {section?.directions ? (
            <button type="button" onClick={() => setMenu(menu === "directions" ? null : "directions")} aria-expanded={menu === "directions"} className="flex items-center gap-1 text-sm font-semibold focus-ring">
              {L("Yönergeler", "Directions")} <ChevronDown size={16} aria-hidden="true" className={menu === "directions" ? "rotate-180" : ""} />
            </button>
          ) : null}
        </div>
        <div className="flex flex-col items-center">
          {left !== null ? (
            timerHidden && left >= 300_000 ? (
              <span className="flex items-center gap-1 text-sm font-bold opacity-70"><Clock size={16} aria-hidden="true" /> {L("Süre gizli", "Timer hidden")}</span>
            ) : (
              <span role="timer" aria-label={L(`Kalan süre ${formatClock(left)}`, `Time remaining ${formatClock(left)}`)} className={`rounded-md px-2 font-mono text-xl font-black tabular-nums sm:text-2xl ${left < 60_000 ? "bg-red-600 text-white" : left < 300_000 ? "bg-amber-300 text-black" : ""}`}>
                {formatClock(left)}
              </span>
            )
          ) : breakLeft !== null ? (
            <span className="font-mono text-xl font-black tabular-nums">{formatClock(breakLeft)}</span>
          ) : null}
          {left !== null && left >= 300_000 ? (
            <button type="button" onClick={() => setTimerHidden(!timerHidden)} aria-pressed={timerHidden} className="mt-0.5 rounded-full border border-current px-3 py-px text-xs font-bold focus-ring">{timerHidden ? L("Göster", "Show") : L("Gizle", "Hide")}</button>
          ) : null}
        </div>
        <div className="flex items-start justify-end gap-0.5 sm:gap-1">
          {inSection ? (
            <>
              <ToolButton icon={<Highlighter size={18} />} label={L("Vurgular ve notlar", "Highlights & Notes")} pressed={panel === "hl"} onClick={() => setPanel(panel === "hl" ? null : "hl")} />
              {state.reference ? <ToolButton icon={<Sigma size={18} />} label={L("Formül sayfası", "Reference")} pressed={panel === "ref"} onClick={() => setPanel(panel === "ref" ? null : "ref")} /> : null}
              {state.calculator ? <ToolButton icon={<Calculator size={18} />} label={L("Hesap makinesi", "Calculator")} pressed={calcOpen} onClick={() => setCalcOpen(!calcOpen)} /> : null}
              {state.scratchNotes ? <ToolButton icon={<NotebookPen size={18} />} label={L("Notlar", "Notes")} pressed={panel === "notes"} onClick={() => setPanel(panel === "notes" ? null : "notes")} /> : null}
            </>
          ) : null}
          <ToolButton icon={<MoreVertical size={18} />} label={L("Diğer", "More")} pressed={menu === "more"} onClick={() => setMenu(menu === "more" ? null : "more")} />
        </div>

        {menu === "directions" && section ? (
          <div role="dialog" aria-label={L("Yönergeler", "Directions")} className={`absolute left-3 top-full z-30 mt-2 w-[min(640px,calc(100vw-24px))] rounded-xl border p-5 shadow-2xl ${card}`} style={font}>
            <p className="whitespace-pre-line leading-relaxed"><RichText text={section.directions} /></p>
            <div className="mt-4 text-right"><button type="button" autoFocus onClick={() => setMenu(null)} className="rounded-full bg-[color:var(--brand)] px-5 py-2 text-sm font-black text-white">{L("Kapat", "Close")}</button></div>
          </div>
        ) : null}
        {menu === "more" ? (
          <div role="menu" aria-label={L("Diğer", "More")} className={`absolute right-3 top-full z-30 mt-2 w-64 rounded-xl border py-2 shadow-2xl ${card}`}>
            {[
              { id: "help", label: L("Yardım", "Help"), icon: <HelpCircle size={18} />, run: () => setPanel("help") },
              { id: "shortcuts", label: L("Kısayollar", "Shortcuts"), icon: <Keyboard size={18} />, run: () => setPanel("shortcuts") },
              { id: "assist", label: L("Erişilebilirlik araçları", "Assistive Technology"), icon: <Accessibility size={18} />, run: () => setPanel("assist") },
              { id: "line", label: lineReader ? L("Satır okuyucu (açık)", "Line Reader (on)") : L("Satır okuyucu", "Line Reader"), icon: <ScanLine size={18} />, run: () => setLineReader(!lineReader) },
              ...(inSection ? [{ id: "break", label: L("Plansız mola", "Unscheduled Break"), icon: <Coffee size={18} />, run: () => setConfirmMore("break") }] : []),
              { id: "exit", label: L("Sınavdan çık", "Exit the Exam"), icon: <TriangleAlert size={18} />, run: () => setConfirmMore("exit") },
            ].map((item) => (
              <button key={item.id} role="menuitem" type="button" onClick={() => { setMenu(null); item.run(); }} className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm font-semibold hover:bg-black/5 focus-ring">
                <span aria-hidden="true">{item.icon}</span>{item.label}
              </button>
            ))}
          </div>
        ) : null}
      </header>

      {/* Status strip: calculator rule · preview label · saving */}
      <div className={`grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 px-3 py-1 text-[11px] font-bold uppercase tracking-wide sm:px-5 ${contrast ? "" : "bg-slate-100"}`}>
        <span className="flex items-center gap-1.5">{inSection && !state.calculator ? <><CalculatorOff /> {L("Hesap makinesi yok", "No calculator allowed")}</> : null}</span>
        <span className="text-center">
          {banner}
          {classExam?.mode === "SELF_PACED" && classExam.stopAt ? (
            <span className="block text-[11px] font-bold">{L("Son teslim", "Due")}: {new Date(classExam.stopAt).toLocaleString(locale === "tr" ? "tr-TR" : "en-GB", { dateStyle: "medium", timeStyle: "short" })}</span>
          ) : null}
        </span>
        <span aria-live="polite" className="flex items-center justify-end gap-1 normal-case tracking-normal opacity-80">
          {saveState === "offline" ? <><WifiOff size={13} aria-hidden="true" /> {L("Çevrimdışı: bağlantı gelince kaydedilecek", "Offline: will save when reconnected")}</> : saveState === "saving" ? L("Kaydediliyor…", "Saving…") : saveState === "error" ? L("Kaydedilmedi", "Not saved") : L("Kaydedildi", "Saved")}
        </span>
      </div>
      {alertBox ? (
        <div role="alertdialog" aria-modal="true" aria-labelledby="exam-alert-title" className="fixed inset-0 z-[95] flex items-center justify-center bg-black/70 p-6">
          <div className="w-full max-w-md rounded-2xl border-4 border-red-600 bg-white p-6 text-center text-[#111827] shadow-2xl">
            <TriangleAlert size={40} className="mx-auto text-red-600" aria-hidden="true" />
            <h2 id="exam-alert-title" className="mt-2 text-xl font-black">{alertBox.kind === "teacher" ? L("Öğretmeninizden uyarı", "Warning from your teacher") : L("Uyarı", "Warning")}</h2>
            <p className="mt-2 text-sm font-semibold">
              {alertBox.kind === "teacher"
                ? alertBox.text
                : alertBox.kind === "focus"
                  ? L("Sınav penceresinden ayrıldınız (başka bir pencere ya da uygulama, ya da pencereyi küçültme).", "You left the exam window (another window or app, or minimising).")
                  : alertBox.kind === "fullscreen"
                    ? L("Tam ekrandan çıktınız.", "You left full screen.")
                    : L("Bu işlem sınav sırasında yasaktır (kopyala, yapıştır, yazdır ya da geliştirici araçları).", "That is not allowed during the exam (copy, paste, print or developer tools).")}
            </p>
            {alertBox.kind !== "teacher" ? <p className="mt-2 text-xs font-bold text-red-700">{L(`Bu, öğretmeninize bildirildi. Bu sınavdaki uyarılarınız: ${warnCount}`, `This has been reported to your teacher. Your warnings in this exam: ${warnCount}`)}</p> : null}
            <button
              type="button"
              autoFocus
              onClick={() => {
                setAlertBox(null);
                if (!document.fullscreenElement) void document.documentElement.requestFullscreen?.().catch(() => undefined);
              }}
              className="mt-5 rounded-full bg-[#1d4ed8] px-6 py-2.5 font-black text-white"
            >
              {L("Anladım, sınava dön", "I understand, return to the exam")}
            </button>
          </div>
        </div>
      ) : null}
      {classExam?.announcement && classExam.announcedAt !== seenNotice ? (
        <div role="alert" className="flex items-start justify-between gap-3 bg-amber-300 px-4 py-2 text-sm font-bold text-[#1f2937]">
          <span>{L("Öğretmeninizden mesaj", "Message from your teacher")}: {classExam.announcement}</span>
          <button type="button" onClick={() => setSeenNotice(classExam.announcedAt)} className="shrink-0 rounded-full bg-[#1f2937] px-3 py-0.5 text-xs text-white">{L("Tamam", "OK")}</button>
        </div>
      ) : null}

      {notice ? <p role="alert" className="bg-amber-300 px-4 py-2 text-center text-sm font-black text-black">{notice}</p> : null}
      {error ? <p role="alert" className="bg-red-600 px-4 py-2 text-center text-sm font-bold text-white">{error}</p> : null}

      <div className="flex min-h-0 flex-1">
        <main className="min-h-0 flex-1 overflow-auto p-4 sm:p-6" style={font}>
          {!inSection ? (
            // The break screen between sections.
            <div className="flex min-h-full items-center justify-center">
              <div className={`max-w-xl rounded-2xl border p-6 ${card}`}>
                <h1 className="text-xl font-black">{L("Mola", "Break")}</h1>
                {breakLeft !== null ? <p role="timer" aria-label={L(`Kalan mola süresi ${formatClock(breakLeft)}`, `Break time remaining ${formatClock(breakLeft)}`)} className="mt-3 font-mono text-4xl font-black tabular-nums">{formatClock(breakLeft)}</p> : null}
                <p className="mt-2 opacity-80">
                  {L(`Bölüm ${state.sectionIndex} kapandı; cevapları artık değiştirilemez.`, `Section ${state.sectionIndex} is closed; its answers can no longer be changed.`)}{" "}
                  {breakLeft !== null ? L("Mola bitince sonraki bölüm kendiliğinden başlar; isterseniz şimdi devam edebilirsiniz.", "The next section starts by itself when the break ends, or you can resume now.") : L("Hazır olduğunuzda sonraki bölümü başlatın. Süre siz başlayınca işlemeye başlar.", "Start the next section when you are ready. The timer starts when you begin.")}
                </p>
                {section ? (
                  <div className="mt-4">
                    <p className="font-bold">Section {state.sectionIndex + 1}: {section.title} · {section.minutes} min</p>
                    {section.directions ? <p className="mt-1 whitespace-pre-line text-sm opacity-80"><RichText text={section.directions} /></p> : null}
                  </div>
                ) : null}
                <button type="button" disabled={busy} onClick={() => void run(() => api.startNextSection(state.attemptId))} className="mt-5 rounded-full bg-[color:var(--brand)] px-6 py-2.5 font-black text-white disabled:opacity-60">{breakLeft !== null ? L("Sınava devam et", "Resume testing") : L("Sonraki bölümü başlat", "Start next section")}</button>
              </div>
            </div>
          ) : reviewing ? (
            // Check your work: every question of the section, with its state; pick one to go back.
            <section aria-labelledby="review-title" className="mx-auto max-w-3xl text-center">
              <h1 id="review-title" className="text-2xl font-black">{L("Cevaplarınızı kontrol edin", "Check your work")}</h1>
              <p className="mt-2 text-sm opacity-80">{L("Gerçek sınavda süre dolmadan sonraki bölüme geçemezsiniz. Bu denemede bir soruya dönmek için onu seçin ya da hazır olduğunuzda bölümü bitirin.", "On test day, you won’t be able to move on to the next section until time expires. For this mock, select a question to go back to it, or finish the section when you are ready.")}</p>
              <div className={`mt-6 rounded-2xl border p-6 text-left ${card}`}>
                <QuestionGrid title={L(`Bölüm ${state.sectionIndex + 1}: ${section?.title ?? ""}`, `Section ${state.sectionIndex + 1}: ${section?.title ?? ""}`)} questions={questions} current={-1} answered={answered} flagged={(id) => Boolean(answers[id]?.flagged)} onPick={goTo} contrast={contrast} />
                <p className="mt-4 text-center text-xs opacity-75">{questions.length - unanswered} answered · {unanswered} unanswered · {flaggedCount} for review</p>
              </div>
            </section>
          ) : q ? (
            <div className={hasStimulus ? "mx-auto grid max-w-[1400px] gap-6 lg:grid-cols-2" : ""}>
              {hasStimulus ? (
                // Split screen: the passage or source on the left, the question on the right.
                <section data-zone="passage" aria-label={L("Metin", "Passage")} className="lg:max-h-[calc(100dvh-210px)] lg:overflow-auto lg:border-r-2 lg:border-dashed lg:pr-6">
                  {q.stimulus ? <Highlightable label={L("Metin", "Passage text")} text={q.stimulus} highlights={highlights[`${q.id}:stimulus`] ?? []} onChange={(list) => setHighlights({ ...highlights, [`${q.id}:stimulus`]: list })} /> : null}
                  {q.stimulusImage ? <ApImage image={q.stimulusImage} className={q.stimulus ? "mt-4" : ""} /> : null}
                </section>
              ) : null}
              <article data-zone="question" aria-labelledby={`q-${q.id}`} className={hasStimulus ? "" : "mx-auto max-w-3xl"}>
                {/* Question header: number · Mark for Review · read aloud · answer eliminator */}
                <div className={`flex items-center gap-2 border-b-2 border-dashed ${contrast ? "border-yellow-200" : "border-slate-800 bg-slate-100"}`}>
                  <h1 id={`q-${q.id}`} className={`grid min-w-9 place-items-center self-stretch px-2 text-base font-black ${contrast ? "bg-yellow-200 text-black" : "bg-slate-900 text-white"}`}>
                    <span className="sr-only">{L("Soru", "Question")} </span>{current + 1}
                  </h1>
                  <button type="button" onClick={() => change(q.id, { flagged: !answers[q.id]?.flagged })} aria-pressed={Boolean(answers[q.id]?.flagged)} className="flex items-center gap-1.5 py-2 text-sm font-semibold focus-ring">
                    <Bookmark size={17} aria-hidden="true" className={answers[q.id]?.flagged ? "fill-red-600 text-red-600" : ""} /> {L("İncelemeye işaretle", "Mark for Review")}
                  </button>
                  <span className="ml-auto text-xs opacity-70">{q.marks} {q.marks === 1 ? "mark" : "marks"}</span>
                  {state.textToSpeech ? <ReadAloud contrast={contrast} text={[q.stimulus, q.prompt, ...q.choices.map((c, i) => `${"ABCDEF"[i]}. ${c}`)].filter(Boolean).map((t) => spokenText(t as string)).join(". ")} /> : null}
                  {q.type === "MCQ" ? (
                    <button type="button" onClick={() => setEliminator(!eliminator)} aria-pressed={eliminator} aria-label={L("Cevap eleyici", "Answer eliminator")} title={L("Cevap eleyici: seçeneklerin üstünü çizin", "Answer eliminator: cross out choices")} className={`mr-1 rounded-md border px-1.5 py-0.5 text-xs font-black focus-ring ${eliminator ? (contrast ? "bg-yellow-200 text-black" : "border-[color:var(--brand)] bg-[color:var(--brand)] text-white") : ""}`}>
                      <span className="line-through decoration-2">ABC</span>
                    </button>
                  ) : null}
                </div>
                <Highlightable className="mt-4" label={L("Soru metni", "Question text")} text={q.prompt} highlights={highlights[`${q.id}:prompt`] ?? []} onChange={(list) => setHighlights({ ...highlights, [`${q.id}:prompt`]: list })} />
                {q.image ? <ApImage image={q.image} className="mt-4" /> : null}
                {q.type === "MCQ" ? (
                  <fieldset className="mt-5 space-y-3">
                    <legend className="sr-only">{L("Bir cevap seçin", "Choose one answer")}</legend>
                    {choiceLetters(q.choices.length).map((letter, i) => {
                      const on = answers[q.id]?.response === letter;
                      const out = (crossed[q.id] ?? []).includes(letter);
                      return (
                        <div key={letter} className="flex items-center gap-3">
                          <label data-zone={`choice-${letter}`} className={`flex flex-1 cursor-pointer items-center gap-3 rounded-xl border-2 p-3 ${on ? (contrast ? "border-yellow-200 bg-yellow-200/20" : "border-[color:var(--brand)] bg-[color:var(--brand-soft)]") : contrast ? "border-yellow-200/60" : "border-slate-400"} ${out ? "opacity-50" : ""}`}>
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
                              className="sr-only"
                            />
                            <span aria-hidden="true" className={`grid size-7 shrink-0 place-items-center rounded-full border-2 text-sm font-bold ${on ? (contrast ? "border-yellow-200 bg-yellow-200 text-black" : "border-[color:var(--brand)] bg-[color:var(--brand)] text-white") : "border-current"}`}>{letter}</span>
                            <span className={`min-w-0 ${out ? "line-through" : ""}`}>
                              <span className="sr-only">{letter}) </span>
                              <RichText text={q.choices[i]} />
                              {q.choiceImages?.[i] ? <ApImage image={q.choiceImages[i]!} className={`${q.choices[i] ? "mt-2" : ""} block max-h-56 w-auto`} /> : null}
                            </span>
                            {out ? <span className="sr-only">{L(" (üstü çizili)", " (crossed out)")}</span> : null}
                          </label>
                          {eliminator ? (
                            <button
                              type="button"
                              onClick={() => {
                                if (!out && on) change(q.id, { response: null });
                                toggleCross(q.id, letter);
                              }}
                              aria-label={out ? L(`${letter} seçeneğinin üstünü çizmeyi geri al`, `Undo cross-out of choice ${letter}`) : L(`${letter} seçeneğinin üstünü çiz`, `Cross out choice ${letter}`)}
                              className="w-12 shrink-0 text-xs font-bold focus-ring"
                            >
                              {out ? <span className="underline">{L("Geri al", "Undo")}</span> : <span className="mx-auto grid size-6 place-items-center rounded-full border-2 border-current text-[11px] line-through decoration-2">{letter}</span>}
                            </button>
                          ) : null}
                        </div>
                      );
                    })}
                    {answers[q.id]?.response ? <button type="button" onClick={() => change(q.id, { response: null })} className="text-xs font-bold underline">{L("Seçimi temizle", "Clear selection")}</button> : null}
                  </fieldset>
                ) : (
                  <div className="mt-5" data-zone="answer-box">
                    <label htmlFor={`frq-${q.id}`} className="sr-only">{L("Cevabınız", "Your answer")}</label>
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
                      className={`w-full rounded-xl border-2 p-3 leading-relaxed ${contrast ? "border-yellow-200 bg-black text-yellow-100" : "border-slate-400 bg-white text-slate-900"}`}
                      style={font}
                    />
                    <p id={`wc-${q.id}`} className="mt-1 text-xs opacity-75">{wordCount(answers[q.id]?.response ?? "")}{q.wordLimit ? ` / ${q.wordLimit}` : ""} {L("kelime", "words")}</p>
                  </div>
                )}
              </article>
            </div>
          ) : null}
          <p className="mx-auto mt-8 max-w-3xl text-center text-[11px] opacity-60">{AP_PRACTICE_LABEL}</p>
        </main>

        {panel ? (
          <aside data-zone={`panel-${panel}`} aria-label={locale === "tr" ? PANEL_NAME_TR[panel] : PANEL_NAME[panel]} className={`w-full max-w-[420px] shrink-0 overflow-auto border-l p-4 max-md:absolute max-md:inset-y-0 max-md:right-0 max-md:z-20 max-md:max-w-[92vw] max-md:shadow-2xl ${card}`}>
            <div className="mb-3 flex items-center justify-between">
              <p className="text-base font-black">{locale === "tr" ? PANEL_NAME_TR[panel] : PANEL_NAME[panel]}</p>
              <button type="button" onClick={() => setPanel(null)} aria-label={L("Kapat", "Close")} className="rounded p-1 focus-ring"><X size={18} aria-hidden="true" /></button>
            </div>
            {panel === "ref" && state.reference ? <ReferencePanel reference={state.reference} /> : null}
            {panel === "notes" ? <NotesPanel attemptId={state.attemptId} contrast={contrast} /> : null}
            {panel === "hl" ? (
              <div className="text-sm">
                {locale === "tr" ? (
                  <p className="opacity-80">Metinde ya da soruda kelimeleri seçin, sonra <b>Vurgula</b> ya da <b>Vurgula ve not ekle</b>’yi seçin. Notunu değiştirmek veya kaldırmak için bir vurguyu seçin.</p>
                ) : (
                  <p className="opacity-80">Select words in the passage or question, then choose <b>Highlight</b> or <b>Highlight and add a note</b>. Select a highlight to change its note or remove it.</p>
                )}
                {q && hlFor(q.id).length ? (
                  <ul className="mt-4 space-y-3">
                    {hlFor(q.id).map((h, i) => {
                      const src = h.field === "stimulus" ? q.stimulus ?? "" : q.prompt;
                      const key = `${q.id}:${h.field}`;
                      return (
                        <li key={i} className="rounded-lg border p-3">
                          <p className="border-l-4 border-yellow-300 pl-2 italic">{plainText(src).slice(h.start, h.end)}</p>
                          {h.note ? <p className="mt-1">{h.note}</p> : null}
                          <button type="button" onClick={() => setHighlights({ ...highlights, [key]: (highlights[key] ?? []).filter((x) => !(x.start === h.start && x.end === h.end)) })} className="mt-1 text-xs font-bold underline">{L("Kaldır", "Remove")}</button>
                        </li>
                      );
                    })}
                  </ul>
                ) : (
                  <p className="mt-4 opacity-70">{L("Bu soruda henüz vurgu yok.", "No highlights on this question yet.")}</p>
                )}
              </div>
            ) : null}
            {panel === "help" ? (
              <div className="space-y-3 text-sm leading-relaxed">
                {locale === "tr" ? (
                  <>
                    <p><b>Cevaplama.</b> Çoktan seçmeli sorularda bir cevap seçin; yazılı cevapları kutuya yazın. Cevaplar otomatik kaydedilir; bağlantı koparsa bu cihazda saklanır ve bağlantı gelince gönderilir.</p>
                    <p><b>Gezinme.</b> <b>Geri</b> ve <b>İleri</b> düğmelerini kullanın ya da alttaki <b>Soru {current + 1} / {questions.length}</b>’i açıp istediğiniz soruya geçin. <b>İncelemeye işaretle</b> bir soruyu sonra dönmek için işaretler.</p>
                    <p><b>Süre.</b> Her bölümün kendi süresi vardır ve Netfener sunucusunda tutulur. 5 ve 1 dakika kala uyarı alırsınız; süre bitince bölüm kapanır ve cevaplar kilitlenir.</p>
                    <p><b>Araçlar.</b> Deneme izin veriyorsa Vurgular ve notlar, cevap eleyici (ABC), Formül sayfası, Hesap makinesi ve Notlar; Satır okuyucu, yazı boyutu ve yüksek kontrast Diğer menüsünde.</p>
                    <p><b>Molalar.</b> Planlı molalar bölümler arasındadır. Plansız mola soruları gizler ama süre işlemeye devam eder.</p>
                  </>
                ) : (
                  <>
                <p><b>Answering.</b> Choose one answer for multiple-choice questions; type written answers in the box. Answers save automatically; if the connection drops they are kept on this device and sent when it is back.</p>
                <p><b>Moving around.</b> Use <b>{L("Geri", "Back")}</b> and <b>{L("İleri", "Next")}</b>, or open <b>Question {current + 1} of {questions.length}</b> at the bottom to jump to any question. <b>{L("İncelemeye işaretle", "Mark for Review")}</b> flags a question to come back to.</p>
                <p><b>Timing.</b> Each section has its own time, kept on Netfener&rsquo;s server. At 5 and 1 minutes you get a warning; at zero the section closes and its answers lock.</p>
                <p><b>Tools.</b> Highlights &amp; Notes, the answer eliminator (ABC), Reference, Calculator and Notes when the mock allows them; Line Reader, text size and high contrast under More.</p>
                <p><b>Breaks.</b> Scheduled breaks come between sections. An unscheduled break hides the questions, but the clock keeps running.</p>
                  </>
                )}
              </div>
            ) : null}
            {panel === "shortcuts" ? (
              <table className="w-full text-sm">
                <tbody>
                  {[
                    ["Alt + →", L("Sonraki soru", "Next question")],
                    ["Alt + ←", L("Önceki soru", "Previous question")],
                    ["Alt + F", L("İncelemeye işaretle", "Mark for Review")],
                    ["Alt + ↑ / ↓", L("Satır okuyucuyu taşı", "Move the line reader")],
                    ["Alt + Shift + ↑ / ↓", L("Satır okuyucuyu uzat veya kısalt", "Make the line reader taller or shorter")],
                    ["Tab / Shift + Tab", L("Kontroller arasında geç", "Move between controls")],
                    ["Space", L("Odaktaki cevabı seç", "Choose the focused answer")],
                    ["Esc", L("Menüleri ve pencereleri kapat", "Close menus and pop-ups")],
                  ].map(([k, v]) => (
                    <tr key={k} className="border-t"><td className="whitespace-nowrap py-2 pr-3 font-mono text-xs font-bold">{k}</td><td className="py-2">{v}</td></tr>
                  ))}
                </tbody>
              </table>
            ) : null}
            {panel === "assist" ? (
              <div className="space-y-4 text-sm">
                <div>
                  <p className="font-bold">{L("Yazı boyutu", "Text size")}</p>
                  <div className="mt-1 flex items-center gap-2">
                    <button type="button" onClick={() => setTextSize(Math.max(0.875, +(textSize - 0.125).toFixed(3)))} aria-label={L("Daha küçük yazı", "Smaller text")} className="rounded-lg border px-3 py-1 font-bold">A−</button>
                    <span className="w-14 text-center tabular-nums">{Math.round(textSize * 100)}%</span>
                    <button type="button" onClick={() => setTextSize(Math.min(1.75, +(textSize + 0.125).toFixed(3)))} aria-label={L("Daha büyük yazı", "Larger text")} className="rounded-lg border px-3 py-1 font-bold">A+</button>
                  </div>
                </div>
                <label className="flex items-center gap-2 font-bold"><input type="checkbox" checked={contrast} onChange={() => setContrast(!contrast)} /> {L("Yüksek kontrast", "High contrast")}</label>
                <label className="flex items-center gap-2 font-bold"><input type="checkbox" checked={lineReader} onChange={() => setLineReader(!lineReader)} /> {L("Satır okuyucu", "Line reader")}</label>
                <p className="opacity-80">{state.textToSpeech ? L("Sesli okuma sizin için açık: her sorudaki hoparlör düğmesini kullanın.", "Read aloud is on for you: use the speaker button on each question.") : L("Sesli okuma onaylı bir düzenleme olarak sunulur; okulunuza veya Netfener’e sorun.", "Read aloud is available as an approved accommodation; ask your school or Netfener.")}{state.extraTimePercent ? L(` Ek süreniz (+%${state.extraTimePercent}) sayaca dahildir.`, ` Your extra time (+${state.extraTimePercent}%) is included in the timer.`) : ""}</p>
                <p className="opacity-80">{L("Ekran okuyucular: sorular, cevaplar ve araçlar etiketlidir; süre istenince okunur.", "Screen readers: questions, answers and tools have labels; the timer is announced on request.")}</p>
              </div>
            ) : null}
          </aside>
        ) : null}
      </div>

      {/* Bottom bar: name · question navigator · Back/Next */}
      <footer data-zone="navigation" className={`relative grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 border-t-2 border-dashed px-3 py-2.5 sm:px-5 ${bar}`}>
        <span className="truncate text-sm font-bold sm:text-base">{state.studentName}</span>
        <div className="flex justify-center">
          {inSection ? (
            <button type="button" onClick={() => setNavOpen(!navOpen)} aria-expanded={navOpen} className="flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-sm font-black text-white focus-ring">
              {reviewing ? L("İnceleme sayfası", "Review page") : L(`Soru ${current + 1} / ${questions.length}`, `Question ${current + 1} of ${questions.length}`)} <ChevronUp size={16} aria-hidden="true" className={navOpen ? "" : "rotate-180"} />
            </button>
          ) : null}
        </div>
        <div className="flex justify-end gap-2">
          {inSection && reviewing ? (
            <>
              <button type="button" onClick={() => goTo(questions.length - 1)} className="rounded-full border-2 border-[color:var(--brand)] px-5 py-2 text-sm font-black text-[color:var(--brand)]">{L("Geri", "Back")}</button>
              <button type="button" disabled={busy} onClick={() => setConfirm("section")} className="rounded-full bg-[color:var(--brand)] px-5 py-2 text-sm font-black text-white disabled:opacity-60">{isLast ? L("Gönder", "Submit") : L("Sonraki bölüm", "Next section")}</button>
            </>
          ) : inSection ? (
            <>
              {current > 0 ? <button type="button" onClick={() => setCurrent(current - 1)} className="rounded-full bg-[color:var(--brand)] px-5 py-2 text-sm font-black text-white">{L("Geri", "Back")}</button> : null}
              <button type="button" onClick={() => (current >= questions.length - 1 ? setReviewing(true) : setCurrent(current + 1))} className="rounded-full bg-[color:var(--brand)] px-5 py-2 text-sm font-black text-white">{L("İleri", "Next")}</button>
            </>
          ) : null}
        </div>

        {navOpen && inSection ? (
          <div role="dialog" aria-label={L("Sorular", "Questions")} className={`absolute bottom-full left-1/2 z-30 mb-3 w-[min(560px,calc(100vw-24px))] -translate-x-1/2 rounded-xl border p-5 shadow-2xl ${card}`}>
            <div className="flex items-center justify-between border-b pb-3">
              <p className="mx-auto font-black">Section {state.sectionIndex + 1} Questions</p>
              <button type="button" onClick={() => setNavOpen(false)} aria-label={L("Kapat", "Close")} className="rounded p-1 focus-ring"><X size={18} aria-hidden="true" /></button>
            </div>
            <QuestionGrid questions={questions} current={reviewing ? -1 : current} answered={answered} flagged={(id) => Boolean(answers[id]?.flagged)} onPick={goTo} contrast={contrast} />
            <div className="mt-4 text-center">
              <button type="button" onClick={() => { setReviewing(true); setNavOpen(false); }} className="rounded-full border-2 border-[color:var(--brand)] px-5 py-1.5 text-sm font-black text-[color:var(--brand)]">{L("İnceleme sayfasına git", "Go to Review Page")}</button>
            </div>
          </div>
        ) : null}
      </footer>

      {lineReader ? <LineReader contrast={contrast} /> : null}
      {calcOpen ? <div data-zone="calculator"><CalculatorWindow contrast={contrast} onClose={() => setCalcOpen(false)} /></div> : null}

      {onBreak ? (
        <div role="dialog" aria-modal="true" aria-labelledby="ub-title" className="fixed inset-0 z-[85] flex items-center justify-center bg-[#1e3a8a] p-6 text-white">
          <div className="max-w-md text-center">
            <Coffee size={40} aria-hidden="true" className="mx-auto" />
            <h2 id="ub-title" className="mt-3 text-2xl font-black">{L("Plansız mola", "Unscheduled break")}</h2>
            <p className="mt-2 opacity-90">{L("Sorular gizli ama süre işlemeye devam ediyor.", "The questions are hidden, but the clock keeps running.")}</p>
            {left !== null ? <p className="mt-4 font-mono text-5xl font-black tabular-nums">{formatClock(left)}</p> : null}
            <button type="button" autoFocus onClick={() => { setOnBreak(false); void api.log(state.attemptId, "resume"); }} className="mt-6 rounded-full bg-white px-8 py-2.5 font-black text-[#1e3a8a]">{L("Sınava devam et", "Resume testing")}</button>
          </div>
        </div>
      ) : null}

      {confirmMore ? (
        <div role="dialog" aria-modal="true" aria-labelledby="more-confirm" className="fixed inset-0 z-[80] flex items-center justify-center bg-black/50 p-4">
          <div className={`w-full max-w-md rounded-2xl border p-5 ${card}`}>
            <h2 id="more-confirm" className="text-lg font-black">{confirmMore === "break" ? L("Plansız mola verilsin mi?", "Take an unscheduled break?") : L("Sınavdan çıkılsın mı?", "Exit the exam?")}</h2>
            <p className="mt-2 text-sm opacity-80">
              {confirmMore === "break"
                ? L("Siz yokken sorular gizlenir ama bölüm süresi işlemeye devam eder.", "The questions will be hidden while you are away, but the section clock keeps running.")
                : L("Cevaplarınız kaydedildi. Siz yokken bölüm süresi işlemeye devam eder; süre bitmeden devam etmek için denemeyi AP denemelerim’den yeniden açın.", "Your answers are saved. The section clock keeps running while you are away; open the mock again from My AP mocks to continue before time runs out.")}
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button type="button" autoFocus onClick={() => setConfirmMore(null)} className="rounded-lg border px-4 py-2 text-sm font-bold">{L("Vazgeç", "Cancel")}</button>
              <button
                type="button"
                onClick={() => {
                  const which = confirmMore;
                  setConfirmMore(null);
                  if (which === "break") {
                    setOnBreak(true);
                    void api.log(state.attemptId, "unscheduled-break");
                  } else void exit();
                }}
                className="rounded-lg bg-[color:var(--brand)] px-4 py-2 text-sm font-black text-white"
              >
                {confirmMore === "break" ? L("Molayı başlat", "Start break") : L("Çık", "Exit")}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {confirm ? (
        <div role="dialog" aria-modal="true" aria-labelledby="ap-confirm" className="fixed inset-0 z-[80] flex items-center justify-center bg-black/50 p-4">
          <div className={`w-full max-w-md rounded-2xl border p-5 ${card}`}>
            <h2 id="ap-confirm" className="text-lg font-black">{confirm === "submit" || isLast ? L("Sınav gönderilsin mi?", "Submit the exam?") : L("Bu bölüm bitirilsin mi?", "Finish this section?")}</h2>
            <p className="mt-2 text-sm opacity-80">
              {unanswered ? L(`Bu bölümde ${unanswered} soru cevapsız. `, `${unanswered} question${unanswered === 1 ? " is" : "s are"} unanswered in this section. `) : ""}
              {confirm === "submit" || isLast ? L("Gönderdikten sonra hiçbir cevap değiştirilemez; kalan bölümler cevapsız sayılır.", "After you submit, no answers can be changed; any remaining sections count as unanswered.") : L("Bu bölüm kilitlenecek ve cevapları değiştirilemeyecek.", "This section will lock and its answers cannot be changed.")}
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button type="button" autoFocus onClick={() => setConfirm(null)} className="rounded-lg border px-4 py-2 text-sm font-bold">{L("Vazgeç", "Cancel")}</button>
              <button
                type="button"
                disabled={busy}
                onClick={() => void run(() => (confirm === "submit" ? api.submit(state.attemptId, pendingList()) : api.finishSection(state.attemptId, pendingList())))}
                className="rounded-lg bg-[color:var(--brand)] px-4 py-2 text-sm font-black text-white disabled:opacity-60"
              >
                {confirm === "submit" || isLast ? L("Evet, gönder", "Yes, submit") : L("Evet, bitir", "Yes, finish")}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

/** A labelled tool in the top bar: icon above, name below (the name hides on narrow screens). */
function ToolButton({ icon, label, pressed, onClick }: { icon: React.ReactNode; label: string; pressed: boolean; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} aria-pressed={pressed} aria-label={label} className={`flex min-w-11 flex-col items-center rounded-md px-1.5 py-1 text-[11px] font-bold focus-ring sm:px-2 ${pressed ? "underline decoration-2 underline-offset-4" : ""}`}>
      <span aria-hidden="true">{icon}</span>
      <span className="hidden whitespace-nowrap sm:block">{label}</span>
    </button>
  );
}

function CalculatorOff() {
  return (
    <span aria-hidden="true" className="relative inline-grid size-4 place-items-center">
      <Calculator size={14} />
      <span className="absolute h-[2px] w-5 rotate-45 bg-current" />
    </span>
  );
}

/** The question numbers with Current, Unanswered and For Review markers. */
function QuestionGrid({ title, questions, current, answered, flagged, onPick, contrast }: { title?: string; questions: { id: string }[]; current: number; answered: (id: string) => boolean; flagged: (id: string) => boolean; onPick: (i: number) => void; contrast: boolean }) {
  const locale = useLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  return (
    <div>
      {title ? <p className="mb-3 text-center font-black">{title}</p> : null}
      <p className="flex flex-wrap justify-center gap-x-5 gap-y-1 border-b pb-3 text-sm">
        <span className="flex items-center gap-1.5"><MapPin size={15} aria-hidden="true" /> {L("Şu anki", "Current")}</span>
        <span className="flex items-center gap-1.5"><span className="inline-block size-4 border border-dashed border-current" /> {L("Cevapsız", "Unanswered")}</span>
        <span className="flex items-center gap-1.5"><Bookmark size={15} aria-hidden="true" className="fill-red-600 text-red-600" /> {L("İncelenecek", "For Review")}</span>
      </p>
      <ol className="mt-4 flex flex-wrap justify-center gap-x-3 gap-y-6 pt-3">
        {questions.map((x, i) => {
          const a = answered(x.id);
          const f = flagged(x.id);
          return (
            <li key={x.id} className="relative">
              {i === current ? <MapPin size={15} aria-hidden="true" className="absolute -top-5 left-1/2 -translate-x-1/2" /> : null}
              <button
                type="button"
                onClick={() => onPick(i)}
                aria-label={L(`Soru ${i + 1}: ${a ? "cevaplandı" : "cevapsız"}${f ? ", incelemeye işaretli" : ""}${i === current ? ", şu anki" : ""}`, `Question ${i + 1}: ${a ? "answered" : "unanswered"}${f ? ", marked for review" : ""}${i === current ? ", current" : ""}`)}
                className={`relative grid size-9 place-items-center text-base font-black focus-ring ${a ? (contrast ? "bg-yellow-200 text-black" : "bg-[color:var(--brand)] text-white") : `border border-dashed ${contrast ? "border-yellow-200" : "border-slate-700 text-[color:var(--brand)]"}`} ${i === current ? "underline" : ""}`}
              >
                {i + 1}
                {f ? <Bookmark size={13} aria-hidden="true" className="absolute -right-1.5 -top-1.5 fill-red-600 text-red-600" /> : null}
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function ReferencePanel({ reference }: { reference: NonNullable<RunnerState["reference"]> }) {
  return (
    <div className="max-h-[70dvh] overflow-auto">
      {reference.text ? <pre className="whitespace-pre-wrap font-mono text-[13px] leading-relaxed">{reference.text}</pre> : null}
      {reference.image ? <ApImage image={reference.image} className={reference.text ? "mt-3" : ""} /> : null}
    </div>
  );
}

/** Notes stay in this browser only; they are never sent or marked. */
function NotesPanel({ attemptId, contrast }: { attemptId: string; contrast: boolean }) {
  const locale = useLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const key = `ap-notes:${attemptId}`;
  // Only rendered after a click, so reading the browser's copy on the first render is safe.
  const [text, setText] = useState(() => store.get(key, ""));
  return (
    <div>
      <label htmlFor="ap-notes" className="sr-only">{L("Karalama notları", "Scratch notes")}</label>
      <textarea id="ap-notes" rows={14} value={text} onChange={(e) => { setText(e.target.value); store.set(key, e.target.value); }} className={`w-full rounded-lg border p-2 text-sm ${contrast ? "border-yellow-200 bg-black" : "bg-white text-slate-900"}`} />
      <p className="mt-1 text-[11px] opacity-70">{L("Notlar yalnızca bu tarayıcıda kalır; öğretmeninize gönderilmez.", "Notes stay in this browser only; they are not sent to your teacher.")}</p>
    </div>
  );
}

