"use client";

import { useCallback, useEffect, useRef, useState, useTransition, type FormEvent } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowRight, BookMarked, Camera, CheckCircle2, ClipboardCheck, ClipboardList, Highlighter, ImagePlus, MapPin, MessageCircle,
  MessageSquareWarning, NotebookPen, Play, Send, Sparkles, X, type LucideIcon,
} from "lucide-react";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { t } from "@/lib/i18n";
import { addRailWordAction, loadRailPanelAction, type RailPanelData, type RailPanelKey } from "@/app/actions/tool-rail";
import { sendChatAction } from "@/app/actions/chat";
import { sendSuggestionAction } from "@/app/actions/suggestions";

type ToolKey = RailPanelKey | "feedback";
type Tool = { key: ToolKey; label: [string, string]; icon: LucideIcon; tone: string; full: string };

/** The tools, in rail order. `tone` colours the icon so each one is easy to find again. */
const TOOLS: Tool[] = [
  { key: "tasks", label: ["Görevlerim", "My tasks"], icon: ClipboardCheck, tone: "text-emerald-600", full: "/dashboard/kocluk" },
  { key: "homework", label: ["Ödevlerim", "My homework"], icon: NotebookPen, tone: "text-orange-600", full: "/dashboard/ogretmen-plani" },
  { key: "words", label: ["Kelime defterim", "My word notebook"], icon: BookMarked, tone: "text-blue-600", full: "/dashboard/kocluk/kelime" },
  { key: "notes", label: ["Okuma notlarım", "My reading notes"], icon: Highlighter, tone: "text-amber-600", full: "/ingilizce-pratik" },
  { key: "messages", label: ["Mesajlarım", "My messages"], icon: MessageCircle, tone: "text-slate-600 dark:text-slate-300", full: "/dashboard/mesajlar" },
  { key: "feedback", label: ["Hızlı geri bildirim", "Quick feedback"], icon: MessageSquareWarning, tone: "text-red-600", full: "" },
];

/** Pages with their own full-screen tools, where the rail would only get in the way (the book reader has its own study tools). */
const HIDDEN = [/^\/cocuk(\/|$)/, /^\/admin(\/|$)/, /^\/ap(\/|$)/, /^\/dashboard\/mesajlar/, /^\/sign-in/, /^\/register/, /^\/kaynaklar\/e-kitaplar\/oku\//];

/**
 * The student's tool rail: a column of icons on the right edge of every page. Each icon opens a
 * panel over the page (tasks for today, teacher homework, word notebook, reading notes, messages,
 * quick feedback) so the student never has to leave what they are studying.
 */
export function ToolRail({ openTasks, unreadMessages }: { openTasks: number; unreadMessages: number }) {
  const locale = useLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const pathname = usePathname();
  const [open, setOpen] = useState<ToolKey | null>(null);
  const [mobileRail, setMobileRail] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLButtonElement | null>(null);

  const close = useCallback(() => {
    setOpen(null);
    opener.current?.focus();
  }, []);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    panel.current?.focus();
    return () => window.removeEventListener("keydown", onKey);
  }, [open, close]);
  // A new page closes the panel.
  const [seenPath, setSeenPath] = useState(pathname);
  if (seenPath !== pathname) {
    setSeenPath(pathname);
    setOpen(null);
    setMobileRail(false);
  }

  const hidden = HIDDEN.some((r) => r.test(pathname));
  // Pages keep a column free on the right for the rail, so it never covers their own buttons.
  useEffect(() => {
    document.documentElement.classList.toggle("has-tool-rail", !hidden);
    return () => document.documentElement.classList.remove("has-tool-rail");
  }, [hidden]);

  if (hidden) return null;
  const badge = (key: ToolKey) => (key === "tasks" ? openTasks : key === "messages" ? unreadMessages : 0);
  const tool = TOOLS.find((x) => x.key === open);

  return (
    <>
      {/* Phones: one small tab on the right edge opens the rail. */}
      <button
        type="button"
        onClick={() => setMobileRail((v) => !v)}
        aria-expanded={mobileRail}
        aria-label={L("Araçlarım", "My tools")}
        className="fixed right-0 top-1/2 z-40 -translate-y-1/2 rounded-l-2xl border border-r-0 border-[color:var(--border)] bg-[color:var(--surface)] px-1.5 py-3 shadow-[0_8px_24px_rgb(var(--shadow-rgb)/.14)] md:hidden print:hidden"
      >
        <Sparkles size={18} className="text-[color:var(--accent-strong)]" aria-hidden="true" />
        {openTasks + unreadMessages > 0 ? <span className="absolute -left-1.5 -top-1.5 grid min-w-5 place-items-center rounded-full bg-[color:var(--accent)] px-1 text-[10px] font-bold leading-5 text-[color:var(--on-accent)]">{openTasks + unreadMessages}</span> : null}
      </button>

      <nav
        aria-label={L("Araçlarım", "My tools")}
        className={`fixed right-3 top-1/2 z-40 -translate-y-1/2 flex-col rounded-[22px] border border-[color:var(--border)] bg-[color:var(--surface)] p-1.5 shadow-[0_12px_32px_rgb(var(--shadow-rgb)/.14)] print:hidden ${mobileRail ? "flex" : "hidden"} md:flex ${mobileRail ? "right-10" : ""}`}
      >
        {TOOLS.map((x, i) => {
          const Icon = x.icon;
          const n = badge(x.key);
          const label = L(...x.label);
          return (
            <div key={x.key} className={`group relative ${i ? "border-t border-[color:var(--border)]" : ""}`}>
              <button
                type="button"
                onClick={(e) => {
                  opener.current = e.currentTarget;
                  setOpen((cur) => (cur === x.key ? null : x.key));
                }}
                aria-pressed={open === x.key}
                aria-label={n ? `${label} (${n})` : label}
                className={`relative grid size-11 place-items-center rounded-2xl transition hover:bg-[color:var(--canvas)] focus-ring ${open === x.key ? "bg-[color:var(--accent-soft)]" : ""}`}
              >
                <Icon size={21} className={x.tone} aria-hidden="true" />
                {n ? <span className="absolute right-0.5 top-0.5 grid min-w-[18px] place-items-center rounded-full bg-[color:var(--accent)] px-1 text-[10px] font-bold leading-[18px] text-[color:var(--on-accent)]">{n > 99 ? "99+" : n}</span> : null}
              </button>
              {/* Name on hover, pointing at the icon. */}
              <span aria-hidden="true" className="pointer-events-none absolute right-full top-1/2 mr-3 hidden -translate-y-1/2 whitespace-nowrap rounded-full bg-[color:var(--accent)] px-3 py-1.5 text-xs font-bold text-[color:var(--on-accent)] shadow-lg group-hover:block">
                {label}
                <span className="absolute -right-1 top-1/2 size-2.5 -translate-y-1/2 rotate-45 bg-[color:var(--accent)]" />
              </span>
            </div>
          );
        })}
      </nav>

      {tool ? (
        <>
          <div className="fixed inset-0 z-[55] bg-black/20 md:bg-transparent" onClick={close} aria-hidden="true" />
          <div
            ref={panel}
            role="dialog"
            aria-modal="true"
            aria-label={L(...tool.label)}
            tabIndex={-1}
            className="fixed inset-y-0 right-0 z-[60] flex w-full max-w-[420px] flex-col border-l border-[color:var(--border)] bg-[color:var(--surface)] shadow-[-18px_0_48px_rgb(var(--shadow-rgb)/.18)] outline-none md:inset-y-3 md:right-20 md:rounded-3xl md:border"
          >
            <header className="flex items-center justify-between gap-3 border-b border-[color:var(--border)] px-5 py-4">
              <h2 className="text-lg font-extrabold">{L(...tool.label)}</h2>
              <button type="button" onClick={close} aria-label={L("Kapat", "Close")} className="grid size-9 place-items-center rounded-full bg-[color:var(--canvas)] hover:bg-[color:var(--border)] focus-ring"><X size={18} aria-hidden="true" /></button>
            </header>
            <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">
              {tool.key === "feedback" ? <FeedbackPanel onSent={() => undefined} /> : <DataPanel panel={tool.key} />}
            </div>
            {tool.full ? (
              <footer className="border-t border-[color:var(--border)] p-4">
                <Link href={tool.full} className="flex items-center justify-between rounded-2xl bg-[color:var(--accent)] px-4 py-3 font-bold text-[color:var(--on-accent)] hover:opacity-95">
                  {L("Tam sayfayı aç", "Open the full page")} <ArrowRight size={18} aria-hidden="true" />
                </Link>
              </footer>
            ) : null}
          </div>
        </>
      ) : null}
    </>
  );
}

function useRailData<K extends RailPanelKey>(panel: K) {
  const [data, setData] = useState<RailPanelData[K] | null | undefined>(undefined);
  const reload = useCallback(() => {
    loadRailPanelAction(panel).then(setData, () => setData(null));
  }, [panel]);
  useEffect(reload, [reload]);
  return { data, reload };
}

function DataPanel({ panel }: { panel: RailPanelKey }) {
  switch (panel) {
    case "tasks": return <TasksPanel />;
    case "homework": return <HomeworkPanel />;
    case "words": return <WordsPanel />;
    case "notes": return <NotesPanel />;
    case "messages": return <MessagesPanel />;
  }
}

function Loading() {
  const locale = useLocale();
  return <div className="space-y-3" aria-busy="true" aria-label={t(locale, "Yükleniyor", "Loading")}>{[0, 1, 2].map((i) => <div key={i} className="h-16 animate-pulse rounded-2xl bg-[color:var(--canvas)]" />)}</div>;
}

function Empty({ icon: Icon, title, copy, href, cta }: { icon: LucideIcon; title: string; copy: string; href: string; cta: string }) {
  return (
    <div className="flex flex-col items-center px-4 py-8 text-center">
      <span className="grid size-12 place-items-center rounded-2xl bg-[color:var(--accent-soft)] text-[color:var(--accent-strong)]"><Icon size={22} aria-hidden="true" /></span>
      <p className="mt-3 font-extrabold">{title}</p>
      <p className="mt-1 text-sm text-[color:var(--muted)]">{copy}</p>
      <Link href={href} className="primary-button mt-4 text-sm">{cta}</Link>
    </div>
  );
}

function Ring({ percent }: { percent: number }) {
  const r = 24;
  const c = 2 * Math.PI * r;
  return (
    <svg viewBox="0 0 60 60" className="size-16 shrink-0" aria-hidden="true">
      <circle cx="30" cy="30" r={r} fill="none" strokeWidth="6" className="stroke-[color:var(--border)]" />
      <circle cx="30" cy="30" r={r} fill="none" strokeWidth="6" strokeLinecap="round" className="stroke-[color:var(--accent)]" strokeDasharray={c} strokeDashoffset={c * (1 - percent / 100)} transform="rotate(-90 30 30)" />
      <text x="30" y="34" textAnchor="middle" className="fill-[color:var(--foreground)] text-[12px] font-extrabold">%{percent}</text>
    </svg>
  );
}

const KIND_LABEL: Record<string, [string, string]> = {
  LESSON: ["Konu anlatımı", "Lesson"], PRACTICE: ["Pratik", "Practice"], TIMED_PRACTICE: ["Süreli pratik", "Timed practice"], MOCK: ["Deneme", "Mock"],
  LEVEL_TEST: ["Seviye testi", "Level test"], VOCAB_REVIEW: ["Kelime tekrarı", "Word review"], MISTAKE_REVIEW: ["Hata tekrarı", "Mistake review"],
  SPEAKING: ["Konuşma", "Speaking"], WRITING: ["Yazma", "Writing"], LISTENING: ["Dinleme", "Listening"], READING: ["Okuma", "Reading"], CUSTOM: ["Görev", "Task"],
};

function TasksPanel() {
  const locale = useLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const { data } = useRailData("tasks");
  if (data === undefined) return <Loading />;
  if (!data || !data.hasPlan) return <Empty icon={ClipboardList} title={L("Henüz çalışma planın yok", "No study plan yet")} copy={L("Ücretsiz koçlukta sana her gün görevler hazırlanır.", "Free coaching gives you tasks for every day.")} href="/dashboard/kocluk" cta={L("Planımı kur", "Set up my plan")} />;
  const total = data.tasks.length;
  const percent = total ? Math.round((data.todayDone / total) * 100) : 0;
  const weekPercent = data.weekTotal ? Math.round((data.weekDone / data.weekTotal) * 100) : 0;
  return (
    <div className="space-y-4">
      <section className="flex items-center gap-4 rounded-2xl border border-[color:var(--border)] bg-gradient-to-br from-[color:var(--surface)] to-[color:var(--accent-soft)] p-4">
        <Ring percent={percent} />
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-[color:var(--accent-strong)]">{L("Bugün", "Today")}</p>
          <p className="font-extrabold">{L(`${data.todayDone} / ${total} görev tamamlandı`, `${data.todayDone} / ${total} tasks done`)}</p>
          <p className="text-xs text-[color:var(--muted)]">{L(`Bu hafta %${weekPercent} · ${data.weekDone} / ${data.weekTotal} görev`, `This week ${weekPercent}% · ${data.weekDone} / ${data.weekTotal} tasks`)}</p>
        </div>
      </section>
      <h3 className="flex items-center gap-2 text-sm font-extrabold">{L("Bugünün görevleri", "Today's tasks")} <span className="rounded-full bg-[color:var(--accent-soft)] px-2 text-xs text-[color:var(--accent-strong)]">{total}</span></h3>
      {total === 0 ? <p className="text-sm text-[color:var(--muted)]">{L("Bugün için görev yok; dinlenme günü.", "No tasks for today: a rest day.")}</p> : null}
      <ul className="space-y-2">
        {data.tasks.map((task) => {
          const done = task.status === "DONE";
          const skipped = task.status === "SKIPPED";
          return (
            <li key={task.id} className={`flex items-center gap-3 rounded-2xl border border-[color:var(--border)] p-3 ${done || skipped ? "bg-[color:var(--canvas)]" : ""}`}>
              <span className={`grid size-10 shrink-0 place-items-center rounded-xl ${done ? "bg-emerald-100 text-emerald-700" : "bg-[color:var(--accent-soft)] text-[color:var(--accent-strong)]"}`}>{done ? <CheckCircle2 size={18} aria-hidden="true" /> : <ClipboardList size={18} aria-hidden="true" />}</span>
              <div className="min-w-0 flex-1">
                <p className={`text-sm font-bold ${done ? "text-[color:var(--muted)] line-through" : ""}`}>{task.title}</p>
                <p className="text-xs text-[color:var(--muted)]">{L(...(KIND_LABEL[task.kind] ?? KIND_LABEL.CUSTOM))} · {task.minutes} {L("dk", "min")}{task.fromTeacher ? ` · ${L("Öğretmenin", "Your teacher")}` : ""}</p>
              </div>
              {done ? <span className="text-xs font-bold text-emerald-700">{L("Tamamlandı", "Done")}</span> : skipped ? <span className="text-xs font-bold text-[color:var(--muted)]">{L("Atlandı", "Skipped")}</span> : task.href ? (
                <Link href={task.href} className="inline-flex items-center gap-1 rounded-xl bg-[color:var(--accent)] px-3 py-2 text-xs font-bold text-[color:var(--on-accent)]"><Play size={13} aria-hidden="true" /> {L("Başla", "Start")}</Link>
              ) : null}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

const dateLabel = (iso: string, locale: "tr" | "en") => new Date(iso).toLocaleDateString(locale === "en" ? "en-GB" : "tr-TR", { day: "numeric", month: "short", timeZone: "UTC" });

function HomeworkPanel() {
  const locale = useLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const { data } = useRailData("homework");
  if (data === undefined) return <Loading />;
  if (!data || (data.open.length === 0 && data.done.length === 0)) return <Empty icon={NotebookPen} title={L("Henüz ödevin yok", "No homework yet")} copy={L("Öğretmenin sana bir çalışma planı verdiğinde ödevlerin burada listelenir.", "When your teacher gives you a study plan, your homework is listed here.")} href="/dashboard/live-sessions" cta={L("Derslerime git", "Go to my lessons")} />;
  return (
    <div className="space-y-4">
      <h3 className="text-sm font-extrabold">{L("Bekleyen ödevler", "Homework to do")} · {data.open.length}</h3>
      {data.open.length === 0 ? <p className="text-sm text-[color:var(--muted)]">{L("Hepsini bitirdin. 🎉", "You've done them all. 🎉")}</p> : null}
      <ul className="space-y-2">
        {data.open.map((h) => (
          <li key={h.id} className={`rounded-2xl border p-3 ${h.overdue ? "border-red-300 bg-red-50/60 dark:bg-red-950/20" : "border-[color:var(--border)]"}`}>
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-sm font-bold">{h.title}</p>
                <p className="text-xs text-[color:var(--muted)]">{L(...(KIND_LABEL[h.kind] ?? KIND_LABEL.CUSTOM))} · {h.minutes} {L("dk", "min")} · {h.isToday ? L("Bugün", "Today") : h.overdue ? L(`Gecikti (${dateLabel(h.date, locale)})`, `Overdue (${dateLabel(h.date, locale)})`) : dateLabel(h.date, locale)}</p>
                {h.detail ? <p className="mt-1 text-xs leading-5">{h.detail}</p> : null}
              </div>
              {h.href ? <Link href={h.href} className="shrink-0 rounded-xl bg-[color:var(--accent)] px-3 py-2 text-xs font-bold text-[color:var(--on-accent)]">{L("Başla", "Start")}</Link> : null}
            </div>
          </li>
        ))}
      </ul>
      {data.done.length ? (
        <>
          <h3 className="pt-2 text-sm font-extrabold">{L("Son bitirdiklerin", "Recently done")}</h3>
          <ul className="space-y-1.5">{data.done.map((d) => <li key={d.id} className="flex items-center gap-2 text-sm text-[color:var(--muted)]"><CheckCircle2 size={15} className="text-emerald-600" aria-hidden="true" /><span className="line-through">{d.title}</span></li>)}</ul>
        </>
      ) : null}
    </div>
  );
}

function WordsPanel() {
  const locale = useLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const { data, reload } = useRailData("words");
  const [term, setTerm] = useState("");
  const [meaning, setMeaning] = useState("");
  const [status, setStatus] = useState<{ ok: boolean; message: string } | null>(null);
  const [pending, start] = useTransition();
  if (data === undefined) return <Loading />;
  if (!data) return null;
  const lists: { label: string; value: number; tone: string; href: string }[] = [
    { label: L("Tekrarı gelenler", "Due for review"), value: data.due, tone: "bg-blue-100 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300", href: "/dashboard/kocluk/kelime" },
    { label: L("Zorlandıklarım", "Hard words"), value: data.hard, tone: "bg-red-100 text-red-700 dark:bg-red-950/40 dark:text-red-300", href: "/dashboard/kocluk/kelime" },
    { label: L("Öğrendiklerim", "Learned"), value: data.mastered, tone: "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300", href: "/dashboard/kocluk/kelime" },
    { label: L("Bildiklerim", "Words I know"), value: data.known, tone: "bg-violet-100 text-violet-700 dark:bg-violet-950/40 dark:text-violet-300", href: "/dashboard/kelime-motoru" },
  ];
  const add = (e: FormEvent) => {
    e.preventDefault();
    start(async () => {
      const res = await addRailWordAction(term, meaning);
      setStatus(res);
      if (res.ok) {
        setTerm("");
        setMeaning("");
        reload();
      }
    });
  };
  return (
    <div className="space-y-4">
      <section className="flex items-center gap-4 rounded-2xl border border-[color:var(--border)] bg-gradient-to-br from-[color:var(--surface)] to-[color:var(--accent-soft)] p-4">
        <span className="grid size-12 place-items-center rounded-2xl bg-[color:var(--accent)] text-[color:var(--on-accent)]"><BookMarked size={22} aria-hidden="true" /></span>
        <div>
          <p className="font-extrabold">{L(`${data.cards} kelime kartı`, `${data.cards} word cards`)}</p>
          <p className="text-xs text-[color:var(--muted)]">{L(`Kelime Motoru’nda ${data.learning} kelime öğreniliyor`, `${data.learning} words in progress in the Word Engine`)}</p>
        </div>
      </section>
      <ul className="grid grid-cols-2 gap-2">
        {lists.map((x) => (
          <li key={x.label}>
            <Link href={x.href} className="flex h-full flex-col rounded-2xl border border-[color:var(--border)] p-3 hover:border-[color:var(--accent)]">
              <span className={`w-fit rounded-lg px-2 py-0.5 text-lg font-black ${x.tone}`}>{x.value}</span>
              <span className="mt-1.5 text-xs font-bold">{x.label}</span>
            </Link>
          </li>
        ))}
      </ul>
      <form onSubmit={add} className="space-y-2 rounded-2xl border border-dashed border-[color:var(--border)] p-3">
        <p className="text-sm font-extrabold">{L("Hızlıca kelime ekle", "Quickly add a word")}</p>
        <div className="grid grid-cols-2 gap-2">
          <input value={term} onChange={(e) => setTerm(e.target.value)} maxLength={80} required placeholder={L("Kelime", "Word")} aria-label={L("Kelime", "Word")} lang="en" className="auth-input text-sm" />
          <input value={meaning} onChange={(e) => setMeaning(e.target.value)} maxLength={200} required placeholder={L("Anlamı", "Meaning")} aria-label={L("Anlamı", "Meaning")} className="auth-input text-sm" />
        </div>
        <button type="submit" disabled={pending} className="secondary-button w-full justify-center text-sm">{pending ? L("Ekleniyor…", "Adding…") : L("Kartlarıma ekle", "Add to my cards")}</button>
        {status ? <p role="status" className={`text-xs font-semibold ${status.ok ? "text-emerald-700" : "text-[color:var(--danger)]"}`}>{status.message}</p> : null}
      </form>
      {data.recent.length ? (
        <div>
          <h3 className="mb-2 text-sm font-extrabold">{L("Son eklenenler", "Recently added")}</h3>
          <ul className="divide-y divide-[color:var(--border)] rounded-2xl border border-[color:var(--border)]">
            {data.recent.map((w) => <li key={w.id} className="flex justify-between gap-3 px-3 py-2 text-sm"><b lang="en">{w.term}</b><span className="truncate text-[color:var(--muted)]">{w.meaning}</span></li>)}
          </ul>
        </div>
      ) : null}
    </div>
  );
}

const MARK: Record<string, string> = { yellow: "bg-yellow-200", green: "bg-green-200", blue: "bg-sky-200", pink: "bg-pink-200" };

function NotesPanel() {
  const locale = useLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const { data } = useRailData("notes");
  if (data === undefined) return <Loading />;
  if (!data || data.total === 0) return <Empty icon={Highlighter} title={L("Henüz notun yok", "No notes yet")} copy={L("İngilizce pratikte okuma metinlerinde ve hikâyelerde bir kelimeye dokun; işaretle ya da not ekle.", "In English practice, tap a word in a reading or story to highlight it or add a note.")} href="/ingilizce-pratik" cta={L("İngilizce pratiğe git", "Go to English practice")} />;
  return (
    <div className="space-y-3">
      <p className="text-sm text-[color:var(--muted)]">{L(`${data.total} işaret ve not`, `${data.total} highlights and notes`)}</p>
      {data.books.length ? (
        <>
          <h3 className="text-sm font-extrabold">{L("Kitaplarımda", "In my books")}</h3>
          <ul className="space-y-2">
            {data.books.map((n, i) => (
              <li key={`${n.bookSlug}:${n.page}:${i}`}>
                <a href={`/kaynaklar/e-kitaplar/oku/${n.bookSlug}`} target="_blank" rel="noopener noreferrer" className="block rounded-2xl border border-[color:var(--border)] p-3 hover:border-[color:var(--accent)]">
                  <div className="flex items-center justify-between gap-2">
                    {n.word ? <span lang="en" className={`rounded px-1.5 font-bold text-slate-900 ${MARK[{ y: "yellow", g: "green", b: "blue", p: "pink" }[n.colour ?? ""] ?? ""] ?? "bg-[color:var(--canvas)] text-[color:var(--foreground)]"}`}>{n.word}</span> : <span className="text-xs font-bold">{L("Sayfa notu", "Page note")}</span>}
                    <span className="truncate text-[11px] font-semibold text-[color:var(--muted)]">{n.title} · {L("s.", "p.")} {n.page}</span>
                  </div>
                  {n.note ? <p className="mt-1.5 line-clamp-3 text-sm leading-6">{n.note}</p> : null}
                </a>
              </li>
            ))}
          </ul>
          {data.notes.length ? <h3 className="pt-1 text-sm font-extrabold">{L("İngilizce pratik", "English practice")}</h3> : null}
        </>
      ) : null}
      <ul className="space-y-2">
        {data.notes.map((n) => (
          <li key={n.key} className="rounded-2xl border border-[color:var(--border)] p-3">
            <div className="flex items-center justify-between gap-2">
              <span lang="en" className={`rounded px-1.5 font-bold text-slate-900 ${MARK[n.colour ?? ""] ?? "bg-[color:var(--canvas)] text-[color:var(--foreground)]"}`}>{n.word}</span>
              <span className="text-[11px] font-semibold text-[color:var(--muted)]">{n.place === "story" ? L("Hikâye", "Story") : L("Okuma", "Reading")} · {n.level}</span>
            </div>
            {n.note ? <p className="mt-1.5 text-sm leading-6">{n.note}</p> : null}
          </li>
        ))}
      </ul>
    </div>
  );
}

function MessagesPanel() {
  const locale = useLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const { data, reload } = useRailData("messages");
  const [body, setBody] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  if (data === undefined) return <Loading />;
  if (!data) return null;
  const send = (e: FormEvent) => {
    e.preventDefault();
    if (!body.trim()) return;
    start(async () => {
      const res = await sendChatAction(null, body);
      if (res.ok) {
        setBody("");
        setError(null);
        reload();
      } else setError(res.error);
    });
  };
  return (
    <div className="flex h-full flex-col gap-3">
      <p className="rounded-2xl bg-[color:var(--accent-soft)] p-3 text-sm">{L("Takıldığın bir soru, dersin ya da hesabınla ilgili her şeyi Netfener ekibine yaz; öğretmenlerimiz cevaplar.", "Write to the Netfener team about a question you're stuck on, a lesson or your account; our teachers reply.")}</p>
      {data.messages.length === 0 ? <p className="py-6 text-center text-sm text-[color:var(--muted)]">{L("Henüz mesajın yok. İlk mesajını aşağıdan yazabilirsin.", "No messages yet. Write your first one below.")}</p> : (
        <ul className="space-y-2">
          {data.messages.map((m) => (
            <li key={m.id} className={`flex ${m.fromStaff ? "justify-start" : "justify-end"}`}>
              <p className={`max-w-[85%] whitespace-pre-line rounded-2xl px-3 py-2 text-sm ${m.fromStaff ? "bg-[color:var(--canvas)]" : "bg-[color:var(--accent)] text-[color:var(--on-accent)]"}`}>
                {m.fromStaff && m.senderName ? <span className="mb-0.5 block text-[11px] font-bold opacity-70">{m.senderName}</span> : null}
                {m.body}
              </p>
            </li>
          ))}
        </ul>
      )}
      {data.waiting ? <p className="text-xs text-[color:var(--muted)]">{L("Mesajın ekibimize ulaştı; cevap gelince burada ve bildirimlerinde görünür.", "Your message reached our team; the reply shows here and in your notifications.")}</p> : null}
      <form onSubmit={send} className="mt-auto flex items-end gap-2">
        <label htmlFor="rail-message" className="sr-only">{L("Mesajın", "Your message")}</label>
        <textarea id="rail-message" value={body} onChange={(e) => setBody(e.target.value)} maxLength={4000} rows={2} placeholder={L("Mesajını yaz…", "Write your message…")} className="auth-input min-h-11 flex-1 resize-none text-sm" />
        <button type="submit" disabled={pending || !body.trim()} aria-label={L("Gönder", "Send")} className="grid size-11 shrink-0 place-items-center rounded-xl bg-[color:var(--accent)] text-[color:var(--on-accent)] disabled:opacity-50"><Send size={18} aria-hidden="true" /></button>
      </form>
      {error ? <p role="alert" className="text-xs font-semibold text-[color:var(--danger)]">{error}</p> : null}
    </div>
  );
}

const FEEDBACK_MAX = 2000;
const MAX_SHOTS = 3;

/** Shrinks an image in the browser (max 1600px wide, JPEG) so a few fit in one upload. */
async function shrink(blob: Blob): Promise<Blob> {
  try {
    const bitmap = await createImageBitmap(blob);
    const scale = Math.min(1, 1600 / bitmap.width);
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    return await new Promise<Blob>((resolve) => canvas.toBlob((b) => resolve(b ?? blob), "image/jpeg", 0.82));
  } catch {
    return blob;
  }
}

/** One frame of the screen the student chooses to share (the browser asks first). */
async function captureScreen(): Promise<Blob | null> {
  if (!navigator.mediaDevices?.getDisplayMedia) return null;
  const stream = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: false });
  try {
    const video = document.createElement("video");
    video.srcObject = stream;
    video.muted = true;
    await video.play();
    await new Promise((r) => setTimeout(r, 250));
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext("2d")?.drawImage(video, 0, 0);
    return await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
  } finally {
    stream.getTracks().forEach((track) => track.stop());
  }
}

function FeedbackPanel({ onSent }: { onSent: () => void }) {
  const locale = useLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const pathname = usePathname();
  const [body, setBody] = useState("");
  const [shots, setShots] = useState<{ blob: Blob; url: string }[]>([]);
  const [status, setStatus] = useState<{ ok: boolean; message?: string } | null>(null);
  const [pending, start] = useTransition();
  const picker = useRef<HTMLInputElement>(null);
  const screen = typeof document === "undefined" ? pathname : document.title.replace(/\s*[|·—-]\s*Netfener\s*$/, "") || pathname;
  const canCapture = typeof navigator !== "undefined" && Boolean(navigator.mediaDevices?.getDisplayMedia);

  const addBlobs = (blobs: Blob[]) => setShots((old) => [...old, ...blobs.slice(0, MAX_SHOTS - old.length).map((blob) => ({ blob, url: URL.createObjectURL(blob) }))]);
  const capture = async () => {
    try {
      const blob = await captureScreen();
      if (blob) addBlobs([blob]);
    } catch {
      // The student closed the browser's share dialog.
    }
  };
  const submit = (e: FormEvent) => {
    e.preventDefault();
    start(async () => {
      const data = new FormData();
      data.set("suggestion", body);
      data.set("page", `${pathname} · ${screen} · ${navigator.userAgent.slice(0, 160)}`);
      for (const [i, s] of shots.entries()) data.append("screenshots", await shrink(s.blob), `screenshot-${i + 1}.jpg`);
      const res = await sendSuggestionAction({ status: "idle" }, data);
      setStatus({ ok: res.status === "sent", message: res.message });
      if (res.status === "sent") {
        setBody("");
        shots.forEach((s) => URL.revokeObjectURL(s.url));
        setShots([]);
        onSent();
      }
    });
  };
  if (status?.ok) {
    return (
      <div className="flex flex-col items-center py-8 text-center" role="status">
        <CheckCircle2 size={36} className="text-emerald-600" aria-hidden="true" />
        <p className="mt-3 font-extrabold">{status.message}</p>
        <button type="button" onClick={() => setStatus(null)} className="ghost-button mt-3 text-sm">{L("Bir tane daha yaz", "Write another")}</button>
      </div>
    );
  }
  return (
    <form onSubmit={submit} className="space-y-3">
      <p className="text-sm text-[color:var(--muted)]">{L("Bir şey çalışmıyor mu, bir fikrin mi var? Kısaca yaz, gerisini biz hallederiz.", "Something not working, or an idea? Write it briefly and we'll take care of the rest.")}</p>
      <p className="flex items-start gap-2 rounded-xl bg-[color:var(--canvas)] px-3 py-2 text-xs"><MapPin size={14} className="mt-0.5 shrink-0" aria-hidden="true" /><span>{L("Bulunduğun ekran:", "Your screen:")} <b>{screen}</b></span></p>
      <label htmlFor="rail-feedback" className="block text-sm font-bold">{L("Ne oldu?", "What happened?")}</label>
      <textarea id="rail-feedback" value={body} onChange={(e) => setBody(e.target.value.slice(0, FEEDBACK_MAX))} rows={6} required minLength={3} placeholder={L("Örn. Dinleme sorusunda ses açılmıyor.", "E.g. The audio won't play in the listening question.")} className="auth-input w-full text-sm" />
      <p className="text-right text-xs text-[color:var(--muted)]">{body.length}/{FEEDBACK_MAX}</p>
      <div className="grid grid-cols-2 gap-2">
        <button type="button" onClick={capture} disabled={!canCapture || shots.length >= MAX_SHOTS} className="flex flex-col items-center gap-1 rounded-2xl border border-[color:var(--border)] p-3 text-xs font-bold hover:border-[color:var(--accent)] disabled:opacity-50"><Camera size={18} className="text-[color:var(--accent-strong)]" aria-hidden="true" />{L("Ekran görüntüsü al", "Take a screenshot")}</button>
        <button type="button" onClick={() => picker.current?.click()} disabled={shots.length >= MAX_SHOTS} className="flex flex-col items-center gap-1 rounded-2xl border border-[color:var(--border)] p-3 text-xs font-bold hover:border-[color:var(--accent)] disabled:opacity-50"><ImagePlus size={18} className="text-[color:var(--accent-strong)]" aria-hidden="true" />{L("Görsel seç", "Choose an image")}</button>
        <input ref={picker} type="file" accept="image/png,image/jpeg,image/webp" multiple hidden onChange={(e) => { addBlobs(Array.from(e.target.files ?? [])); e.target.value = ""; }} />
      </div>
      {shots.length ? (
        <ul className="flex gap-2">
          {shots.map((s, i) => (
            <li key={s.url} className="relative">
              {/* eslint-disable-next-line @next/next/no-img-element -- a local preview of the student's own image */}
              <img src={s.url} alt={L(`Ek ${i + 1}`, `Attachment ${i + 1}`)} className="size-16 rounded-xl border border-[color:var(--border)] object-cover" />
              <button type="button" onClick={() => setShots((old) => { URL.revokeObjectURL(old[i].url); return old.filter((_, j) => j !== i); })} aria-label={L("Kaldır", "Remove")} className="absolute -right-1.5 -top-1.5 grid size-5 place-items-center rounded-full bg-slate-900 text-white"><X size={12} aria-hidden="true" /></button>
            </li>
          ))}
        </ul>
      ) : null}
      <button type="submit" disabled={pending || body.trim().length < 3} className="primary-button w-full justify-center"><Send size={16} aria-hidden="true" /> {pending ? L("Gönderiliyor…", "Sending…") : L("Gönder", "Send")}</button>
      {status && !status.ok ? <p role="alert" className="text-sm font-semibold text-[color:var(--danger)]">{status.message}</p> : null}
      <p className="text-xs leading-5 text-[color:var(--muted)]">{L("Sayfa adresi ve tarayıcı bilgin bildirime eklenir. Görüntüde şifre veya kart bilgisi olmadığından emin ol.", "The page address and your browser details are added. Make sure no password or card details are in the image.")}</p>
    </form>
  );
}
