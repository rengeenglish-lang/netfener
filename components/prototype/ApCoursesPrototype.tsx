"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowLeft, Bell, BookOpen, ChevronDown, ClipboardList, Filter, LayoutDashboard, LayoutGrid, Library, List, MoreVertical, Radio, Search, Settings, Users } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { t, type Locale } from "@/lib/i18n";

/**
 * Design prototype only: the teacher's AP courses page in a light frosted-glass style with a dark teal
 * sidebar. Sample classes, held in the browser; nothing is read from or saved to an account.
 */

type Palette = { from: string; to: string; fold: string };
const P: Record<string, Palette> = {
  pink: { from: "#f9a8d4", to: "#db2777", fold: "#9d174d" },
  mint: { from: "#6ee7b7", to: "#10b981", fold: "#047857" },
  coral: { from: "#fca5a5", to: "#ef4444", fold: "#b91c1c" },
  amber: { from: "#fcd34d", to: "#f59e0b", fold: "#b45309" },
  sky: { from: "#93c5fd", to: "#3b82f6", fold: "#1d4ed8" },
  teal: { from: "#5eead4", to: "#14b8a6", fold: "#0f766e" },
  violet: { from: "#c4b5fd", to: "#8b5cf6", fold: "#6d28d9" },
  lemon: { from: "#fde68a", to: "#facc15", fold: "#a16207" },
  cyan: { from: "#a5f3fc", to: "#06b6d4", fold: "#0e7490" },
};

type Course = {
  id: string; name: string; subject: string; palette: keyof typeof P; students: number; mocks: number;
  done: number; running: number; waiting: number; attention?: [string, string]; teacher: string; about?: [string, string];
};

const FEATURED: Course[] = [
  { id: "f1", name: "AP Calculus AB · 1A", subject: "AP Calculus AB", palette: "pink", students: 28, mocks: 6, done: 12, running: 2, waiting: 8, teacher: "Mehmet Kaya",
    about: ["Limitler, türev ve integral; her ünitenin sonunda zamanlı bir deneme ve canlı sınıf sınavı.", "Limits, derivatives and integrals, with a timed mock and a live class exam after every unit."] },
  { id: "f2", name: "AP Psychology · 1B", subject: "AP Psychology", palette: "mint", students: 24, mocks: 4, done: 9, running: 1, waiting: 14, teacher: "Elif Demir",
    about: ["Bilişsel, gelişimsel ve sosyal psikoloji; FRQ yazımı için haftalık öğretmen geri bildirimi.", "Cognitive, developmental and social psychology, with weekly teacher feedback on FRQ writing."] },
];

const ALL: Course[] = [
  { id: "c1", name: "AP Calculus AB · 1A", subject: "AP Calculus AB", palette: "coral", students: 28, mocks: 6, done: 12, running: 2, waiting: 8, teacher: "Mehmet Kaya" },
  { id: "c2", name: "AP Calculus BC · 2A", subject: "AP Calculus BC", palette: "amber", students: 19, mocks: 5, done: 6, running: 3, waiting: 10, teacher: "Mehmet Kaya", attention: ["3 öğrenci teslim tarihini kaçırdı", "3 students missed the deadline"] },
  { id: "c3", name: "AP Physics 1 · 1A", subject: "AP Physics 1", palette: "sky", students: 22, mocks: 4, done: 10, running: 1, waiting: 11, teacher: "Can Yılmaz" },
  { id: "c4", name: "AP Psychology · 1B", subject: "AP Psychology", palette: "teal", students: 24, mocks: 4, done: 9, running: 1, waiting: 14, teacher: "Elif Demir" },
  { id: "c5", name: "AP English Language", subject: "AP English Language", palette: "sky", students: 31, mocks: 7, done: 15, running: 4, waiting: 12, teacher: "Ayşe Arslan" },
  { id: "c6", name: "AP Computer Science A", subject: "AP Computer Science A", palette: "violet", students: 17, mocks: 5, done: 8, running: 2, waiting: 7, teacher: "Can Yılmaz" },
  { id: "c7", name: "AP Biology · 1C", subject: "AP Biology", palette: "lemon", students: 26, mocks: 3, done: 4, running: 0, waiting: 22, teacher: "Zeynep Kaya", attention: ["Canlı sınav 10 dk sonra, video bağlantısı yok", "Live exam in 10 min, no video link"] },
  { id: "c8", name: "Pre-AP Psychology", subject: "Pre-AP Psychology", palette: "cyan", students: 14, mocks: 2, done: 5, running: 1, waiting: 8, teacher: "Elif Demir" },
];

const INITIALS = [["A", "#d1fae5", "#047857"], ["B", "#d1fae5", "#047857"], ["C", "#ccfbf1", "#0f766e"], ["D", "#fef3c7", "#b45309"], ["E", "#e5e7eb", "#4b5563"]] as const;

/** The folder-like class icon from the reference: a gradient tile, a lighter tab and a white arc. */
function ClassIcon({ palette, size = 44, className = "" }: { palette: Palette; size?: number; className?: string }) {
  const id = `g-${palette.to.slice(1)}-${size}`;
  return (
    <svg width={size} height={size} viewBox="0 0 96 96" aria-hidden="true" className={`shrink-0 drop-shadow-[0_8px_14px_rgba(15,23,42,.18)] ${className}`}>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor={palette.from} /><stop offset="100%" stopColor={palette.to} /></linearGradient>
      </defs>
      <rect x="0" y="0" width="96" height="96" rx="22" fill={palette.from} opacity=".45" />
      <path d="M0 40 Q0 30 10 30 H58 Q70 30 72 42 L74 50 H96 V74 Q96 96 74 96 H22 Q0 96 0 74 Z" fill={`url(#${id})`} />
      <path d="M78 56 H96 V74 Q96 96 74 96 H70 Q78 80 78 56 Z" fill={palette.fold} opacity=".9" />
      <path d="M30 96 Q34 70 60 66 Q80 63 96 70" fill="none" stroke="white" strokeOpacity=".85" strokeWidth="3.5" />
    </svg>
  );
}

/** Mocks finished / in progress / not started, as one segmented bar (with counts when large). */
function Progress({ c, large }: { c: Course; large?: boolean }) {
  const total = c.done + c.running + c.waiting || 1;
  const seg = (n: number, color: string, ring: string, label: string) => (
    <span className="relative h-2 rounded-full" style={{ width: `${(n / total) * 100}%`, minWidth: n ? (large ? 30 : 18) : 0, background: color }}>
      {large && n ? <span className={`absolute -top-[7px] right-0 grid h-5 min-w-5 translate-x-1/2 place-items-center rounded-full border-2 bg-white px-1 text-[10px] font-bold ${ring}`} title={label}>{n}</span> : null}
    </span>
  );
  return (
    <div className={`flex items-center gap-1 ${large ? "pr-3 pt-1" : ""}`}>
      {seg(c.done, "#3fb68b", "border-emerald-500 text-emerald-700", "done")}
      {seg(c.running, "#f6c85f", "border-amber-400 text-amber-700", "running")}
      {seg(c.waiting, "#c7cdd4", "border-slate-400 text-slate-600", "waiting")}
    </div>
  );
}

function Avatars({ count, small }: { count: number; small?: boolean }) {
  const shown = small ? INITIALS.slice(0, 2) : INITIALS;
  return (
    <div className="flex items-center gap-1">
      {shown.map(([l, bg, fg]) => <span key={l} className={`grid ${small ? "h-6 w-6 text-[10px]" : "h-7 w-7 text-[11px]"} place-items-center rounded-full border font-bold`} style={{ background: bg, color: fg, borderColor: fg + "55" }}>{l}</span>)}
      <span className={`rounded-full bg-cyan-100 px-2 ${small ? "py-0.5 text-[10px]" : "py-1 text-[11px]"} font-bold text-cyan-800`}>+{count - shown.length}</span>
    </div>
  );
}

const card = "rounded-[22px] border border-white/70 bg-white/70 shadow-[0_10px_30px_-12px_rgba(15,60,80,.25)] backdrop-blur-xl";

export function ApCoursesPrototype({ locale, viewerName }: { locale: Locale; viewerName: string }) {
  const T = (tr: string, en: string) => t(locale, tr, en);
  const L = (pair: [string, string]) => t(locale, pair[0], pair[1]);
  const [view, setView] = useState<"grid" | "list">("grid");
  const [subject, setSubject] = useState("");
  const [showFilter, setShowFilter] = useState(false);
  const subjects = useMemo(() => [...new Set(ALL.map((c) => c.subject))], []);
  const list = ALL.filter((c) => !subject || c.subject === subject);
  const nav: { icon: LucideIcon; label: string; active?: boolean }[] = [
    { icon: LayoutDashboard, label: T("Panel", "Dashboard") },
    { icon: Users, label: T("Öğrenciler", "Students") },
    { icon: BookOpen, label: T("Kurslar", "Courses"), active: true },
    { icon: Radio, label: T("Sınıf sınavları", "Class exams") },
    { icon: ClipboardList, label: T("Sonuçlar", "Results") },
    { icon: Library, label: T("Denemeler", "Mocks") },
  ];
  const meta = (c: Course) => <p className="whitespace-nowrap text-xs text-slate-500">{c.students} {T("öğrenci", "students")} <span className="mx-1.5 text-slate-300">|</span> {c.mocks} {T("deneme", "mocks")}</p>;

  return (
    <div className="fixed inset-0 z-[70] overflow-y-auto bg-[linear-gradient(135deg,#eef1f3_0%,#e6eef3_50%,#eef0f4_100%)] p-3 text-slate-800 sm:p-6 lg:p-10">
      <div className="mx-auto max-w-[1400px] rounded-[44px] border-[3px] border-[#1e6f86] bg-white/30 p-2 shadow-[0_30px_80px_-30px_rgba(14,80,100,.45)] sm:p-3">
        <div className="relative flex min-h-[88vh] overflow-hidden rounded-[36px] bg-[#0f4c5c]">
          {/* Sidebar */}
          <nav aria-label={T("Prototip menüsü", "Prototype menu")} className="hidden w-[150px] shrink-0 flex-col items-center gap-7 py-20 text-white/85 md:flex">
            {nav.map((n) => (
              <span key={n.label} className={`flex flex-col items-center gap-2 text-sm ${n.active ? "font-bold text-white" : ""}`}>
                <span className={`grid h-11 w-11 place-items-center rounded-2xl ${n.active ? "bg-white text-[#0f4c5c] shadow-[0_0_0_3px_rgba(255,255,255,.25)]" : "bg-white/10"}`}><n.icon size={20} aria-hidden="true" /></span>
                {n.label}
              </span>
            ))}
          </nav>

          {/* Main glass area */}
          <main className="relative min-w-0 flex-1 overflow-hidden rounded-[32px] bg-[radial-gradient(ellipse_at_10%_10%,#fbf3ee_0%,transparent_45%),radial-gradient(ellipse_at_70%_0%,#d6e9f5_0%,transparent_50%),radial-gradient(ellipse_at_90%_60%,#e3e1f6_0%,transparent_45%),linear-gradient(180deg,#f2f5f7,#eef2f6)] px-4 pb-10 pt-5 shadow-[-20px_0_60px_-20px_rgba(0,0,0,.35)] sm:px-8">
            <header className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-2xl bg-gradient-to-br from-sky-400 to-[#0f4c5c] text-sm font-black text-white shadow-md">N</span>
                <span className="whitespace-nowrap font-bold">Netfener AP</span>
                <span className="whitespace-nowrap rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide text-amber-800">{T("Prototip · örnek veriler", "Prototype · sample data")}</span>
              </div>
              <div className="flex items-center gap-2">
                {[Search, Bell, Settings].map((I, i) => <span key={i} className="grid h-9 w-9 place-items-center rounded-full border border-white/80 bg-white/60 text-slate-600 shadow-sm"><I size={16} aria-hidden="true" /></span>)}
                <span className="ml-1 flex items-center gap-2 rounded-full border border-white/80 bg-white/60 py-1 pl-1 pr-3 shadow-sm">
                  <span className="grid h-7 w-7 place-items-center rounded-full bg-[#0f4c5c] text-xs font-bold text-white">{viewerName.slice(0, 1)}</span>
                  <span className="leading-tight"><span className="block text-xs font-bold">{viewerName.split(" ")[0]}</span><span className="block text-[10px] text-slate-500">{T("Öğretmen", "Teacher")}</span></span>
                  <ChevronDown size={14} aria-hidden="true" className="text-slate-500" />
                </span>
              </div>
            </header>

            <div className="mt-6 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-sm text-slate-500">{T("Panel", "Dashboard")}</p>
                <h1 className="flex items-center gap-2 text-3xl font-extrabold tracking-tight text-slate-900"><Link href="/admin/ap/kurslar" aria-label={T("Gerçek sayfaya dön", "Back to the real page")} className="text-slate-500 hover:text-slate-900"><ArrowLeft size={20} /></Link>{T("AP kurslarım", "My AP courses")}</h1>
              </div>
              <div className="relative flex items-center gap-2">
                <span className="flex rounded-xl border border-white/80 bg-white/60 p-1 shadow-sm">
                  <button type="button" aria-pressed={view === "grid"} aria-label={T("Kart görünümü", "Grid view")} onClick={() => setView("grid")} className={`grid h-8 w-8 place-items-center rounded-lg ${view === "grid" ? "bg-[#0f4c5c] text-white" : "text-slate-500"}`}><LayoutGrid size={16} /></button>
                  <button type="button" aria-pressed={view === "list"} aria-label={T("Liste görünümü", "List view")} onClick={() => setView("list")} className={`grid h-8 w-8 place-items-center rounded-lg ${view === "list" ? "bg-[#0f4c5c] text-white" : "text-slate-500"}`}><List size={16} /></button>
                </span>
                <button type="button" aria-expanded={showFilter} aria-label={T("Derse göre süz", "Filter by subject")} onClick={() => setShowFilter((v) => !v)} className={`grid h-10 w-10 place-items-center rounded-xl border border-white/80 shadow-sm ${subject ? "bg-[#0f4c5c] text-white" : "bg-white/60 text-slate-600"}`}><Filter size={16} /></button>
                {showFilter ? (
                  <div className="absolute right-0 top-12 z-10 w-60 rounded-2xl border border-white bg-white/95 p-2 shadow-xl backdrop-blur">
                    {["", ...subjects].map((s) => <button key={s || "all"} type="button" onClick={() => { setSubject(s); setShowFilter(false); }} className={`block w-full rounded-xl px-3 py-2 text-left text-sm ${subject === s ? "bg-cyan-50 font-bold text-[#0f4c5c]" : "hover:bg-slate-50"}`}>{s || T("Tüm dersler", "All subjects")}</button>)}
                  </div>
                ) : null}
                <span className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#0f4c5c] px-4 text-xs font-bold uppercase tracking-wide text-white shadow-[0_8px_18px_-6px_rgba(15,76,92,.7)]"><BookOpen size={15} aria-hidden="true" /> {T("Sınıf oluştur", "Create class")}</span>
              </div>
            </div>

            {/* Featured classes */}
            <div className="mt-6 grid gap-5 xl:grid-cols-2">
              {FEATURED.map((c) => (
                <article key={c.id} className="rounded-[26px] border border-white/80 bg-white/45 p-4 shadow-[0_14px_40px_-16px_rgba(15,60,80,.3)] backdrop-blur-xl">
                  <div className="flex gap-4">
                    <ClassIcon palette={P[c.palette]} size={92} className="h-16 w-16 sm:h-[92px] sm:w-[92px]" />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        {meta(c)}
                        <span className="flex items-center gap-1"><span className="grid h-7 w-7 place-items-center rounded-full bg-white/80"><span className="h-2.5 w-2.5 rounded-full bg-emerald-500" /></span><MoreVertical size={16} className="text-slate-400" aria-hidden="true" /></span>
                      </div>
                      <h2 className="truncate text-xl font-extrabold text-slate-900">{c.name}</h2>
                      {c.about ? <p className="mt-1 line-clamp-2 text-sm text-slate-600">{L(c.about)}</p> : null}
                    </div>
                  </div>
                  <div className="mt-4 grid gap-4 rounded-2xl bg-white/75 p-4 sm:grid-cols-[1.1fr_1.3fr_1fr]">
                    <div><p className="mb-2 text-xs font-semibold text-slate-500">{T("Deneme ilerlemesi", "Mock progress")}</p><Progress c={c} large /></div>
                    <div><p className="mb-2 text-xs font-semibold text-slate-500">{T("Öğrenciler", "Students")}</p><Avatars count={c.students} /></div>
                    <div><p className="mb-2 text-xs font-semibold text-slate-500">{T("Öğretmen", "Teacher")}</p><p className="flex items-center gap-2 whitespace-nowrap text-sm font-bold"><span className="grid h-6 w-6 shrink-0 place-items-center rounded-full border border-cyan-300 bg-cyan-50 text-[10px] text-cyan-800">{c.teacher[0]}</span>{c.teacher}</p></div>
                  </div>
                </article>
              ))}
            </div>

            {/* All classes */}
            <h2 className="mt-9 text-xl font-extrabold text-slate-900">{T("Tüm sınıflar", "All classes")}{subject ? <span className="ml-2 text-sm font-semibold text-slate-500">· {subject}</span> : null}</h2>
            <div className={view === "grid" ? "mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4" : "mt-4 space-y-3"}>
              {list.map((c) => view === "grid" ? (
                <article key={c.id} className={`${card} p-3 ${c.attention ? "border-red-300 ring-1 ring-red-300" : ""}`}>
                  <div className="flex gap-3 p-1">
                    <ClassIcon palette={P[c.palette]} size={36} />
                    <div className="min-w-0">{meta(c)}<h3 className="truncate font-bold text-slate-900">{c.name}</h3></div>
                  </div>
                  <div className="mt-2 flex items-center gap-2 px-1">
                    <span className="grid h-7 w-7 place-items-center rounded-full bg-slate-100" title={c.attention ? L(c.attention) : T("Her şey yolunda", "All good")}><span className={`h-2.5 w-2.5 rounded-full ${c.attention ? "bg-red-500" : "bg-emerald-500"}`} /></span>
                    <MoreVertical size={15} className="text-slate-400" aria-hidden="true" />
                    {c.attention ? <span className="truncate text-xs font-semibold text-red-600">{L(c.attention)}</span> : null}
                  </div>
                  <div className="mt-3 grid grid-cols-2 gap-3 rounded-2xl bg-slate-50/80 p-3">
                    <div><p className="mb-2 text-[11px] font-semibold text-slate-500">{T("Deneme ilerlemesi", "Mock progress")}</p><Progress c={c} /></div>
                    <div><p className="mb-1.5 text-[11px] font-semibold text-slate-500">{T("Öğrenciler", "Students")}</p><Avatars count={c.students} small /></div>
                  </div>
                </article>
              ) : (
                <article key={c.id} className={`${card} flex flex-wrap items-center gap-4 p-3 ${c.attention ? "border-red-300 ring-1 ring-red-300" : ""}`}>
                  <ClassIcon palette={P[c.palette]} size={36} />
                  <div className="min-w-[180px] flex-1"><h3 className="font-bold text-slate-900">{c.name}</h3>{meta(c)}</div>
                  <div className="w-40"><Progress c={c} /></div>
                  <Avatars count={c.students} small />
                  <span className="w-48 truncate text-xs font-semibold text-red-600">{c.attention ? L(c.attention) : ""}</span>
                  <span className={`h-2.5 w-2.5 rounded-full ${c.attention ? "bg-red-500" : "bg-emerald-500"}`} />
                </article>
              ))}
            </div>

            <p className="mt-8 text-center text-xs text-slate-500">{T("Bu sayfa yalnızca tasarım önizlemesidir. Gerçek AP kurslarım sayfası değişmedi; sınıflar örnektir.", "This page is a design preview only. The real My AP courses page is unchanged; the classes are samples.")} <Link href="/admin/ap/kurslar" className="font-semibold text-[#0f4c5c] underline">{T("Gerçek sayfa", "Real page")}</Link></p>
          </main>
        </div>
      </div>
    </div>
  );
}
