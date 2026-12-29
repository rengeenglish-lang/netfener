"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { BarChart3, Bell, BookOpenCheck, CalendarClock, CircleHelp, ClipboardList, FilePlus2, Info, LayoutGrid, List, MonitorPlay, MoreHorizontal, PlayCircle, PlusCircle, Radio, Search, Settings, SlidersHorizontal, Star } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { t, type Locale } from "@/lib/i18n";

/**
 * Design prototype only: the student's AP dashboard in a bright blue "file drive" style. Sample data,
 * held in the browser; nothing is read from or saved to an account.
 */

const BLUE = "#2563d8";

type Status = "done" | "progress" | "new" | "due";
type Mock = { id: string; name: string; subject: string; color: string; teachers: string[]; when: [string, string]; status: Status; score?: string; minutes: number; starred?: boolean };

const MOCKS: Mock[] = [
  { id: "m1", name: "Calculus practice mock 3", subject: "AP Calculus AB", color: "#3b82f6", teachers: ["M"], when: ["Bugün · 09:40", "Today · 09:40"], status: "progress", minutes: 105, starred: true },
  { id: "m2", name: "Unit 4 · Contextual applications", subject: "AP Calculus AB", color: "#3b82f6", teachers: ["M", "E"], when: ["Dün · 18:20", "Yesterday · 18:20"], status: "done", score: "4", minutes: 90 },
  { id: "m3", name: "Psychology full mock 1", subject: "AP Psychology", color: "#16a34a", teachers: ["E"], when: ["12 Ara · 16:05", "12 Dec · 16:05"], status: "done", score: "5", minutes: 120 },
  { id: "m4", name: "Class exam · Cognition", subject: "AP Psychology", color: "#16a34a", teachers: ["E"], when: ["Teslim: Cuma 23:59", "Due: Friday 23:59"], status: "due", minutes: 45 },
  { id: "m5", name: "Kinematics checkpoint", subject: "AP Physics 1", color: "#f97316", teachers: ["C"], when: ["9 Ara · 11:30", "9 Dec · 11:30"], status: "done", score: "3", minutes: 60 },
  { id: "m6", name: "Argument essay practice", subject: "AP English Language", color: "#ef4444", teachers: ["A"], when: ["Yeni", "New"], status: "new", minutes: 40 },
];

const STATUS: Record<Status, { tr: string; en: string; cls: string }> = {
  done: { tr: "Bitti", en: "Done", cls: "bg-emerald-50 text-emerald-700" },
  progress: { tr: "Devam ediyor", en: "In progress", cls: "bg-blue-50 text-blue-700" },
  new: { tr: "Başlanmadı", en: "Not started", cls: "bg-slate-100 text-slate-600" },
  due: { tr: "Sınıf sınavı", en: "Class exam", cls: "bg-amber-50 text-amber-700" },
};

const FACES = [["M", "#fde68a", "#92400e"], ["E", "#bbf7d0", "#166534"], ["C", "#fed7aa", "#9a3412"], ["A", "#fecaca", "#991b1b"], ["Z", "#ddd6fe", "#5b21b6"]] as const;
const face = (l: string) => FACES.find((f) => f[0] === l) ?? FACES[0];

function Face({ l, size = 32, ring = "white" }: { l: string; size?: number; ring?: string }) {
  const [, bg, fg] = face(l);
  return <span className="grid place-items-center rounded-full font-bold" style={{ width: size, height: size, background: bg, color: fg, fontSize: size * 0.38, boxShadow: `0 0 0 2px ${ring}` }}>{l}</span>;
}

/** A folder-shaped card: a rounded panel with a raised tab on its top edge, like the reference. */
function Folder({ active, children, label }: { active?: boolean; children: React.ReactNode; label: string }) {
  return (
    <div className="relative pt-4" aria-label={label}>
      <span aria-hidden="true" className={`absolute left-[44%] top-0 h-6 w-[56%] rounded-tr-2xl rounded-tl-[28px] ${active ? "" : "bg-[#eef2f8]"}`} style={active ? { background: BLUE } : undefined} />
      <div className={`relative h-full rounded-2xl p-4 ${active ? "text-white shadow-[0_18px_30px_-14px_rgba(37,99,216,.8)]" : "bg-[#eef2f8] text-slate-800"}`} style={active ? { background: BLUE } : undefined}>{children}</div>
    </div>
  );
}

export function ApDashboardPrototype({ locale, viewerName }: { locale: Locale; viewerName: string }) {
  const T = (tr: string, en: string) => t(locale, tr, en);
  const L = (pair: [string, string]) => t(locale, pair[0], pair[1]);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState("m1");
  const [view, setView] = useState<"list" | "grid">("list");
  const [stars, setStars] = useState(() => new Set(MOCKS.filter((m) => m.starred).map((m) => m.id)));
  const rows = useMemo(() => MOCKS.filter((m) => `${m.name} ${m.subject}`.toLocaleLowerCase(locale === "tr" ? "tr" : "en").includes(query.toLocaleLowerCase(locale === "tr" ? "tr" : "en"))), [query, locale]);

  const nav: { icon: LucideIcon; label: string; active?: boolean }[] = [
    { icon: ClipboardList, label: T("AP denemelerim", "My AP mocks"), active: true },
    { icon: Radio, label: T("Sınıf sınavlarım", "My class exams") },
    { icon: BarChart3, label: T("AP raporum", "My AP report") },
    { icon: MonitorPlay, label: T("Sınav aracı önizleme", "Exam tool preview") },
    { icon: PlusCircle, label: T("AP sınavı ekle", "Add AP exams") },
    { icon: Star, label: T("Yıldızlılar", "Starred") },
    { icon: Bell, label: T("Bildirimler", "Notifications") },
  ];

  return (
    <div className="fixed inset-0 z-[70] overflow-y-auto p-3 sm:p-8" style={{ background: BLUE }}>
      <div className="mx-auto max-w-[1280px] overflow-hidden rounded-[40px] bg-white shadow-[0_40px_80px_-30px_rgba(0,0,0,.45)]">
        {/* Top bar */}
        <header className="flex flex-wrap items-center gap-4 px-6 py-5 sm:px-8">
          <div className="flex w-full items-center gap-2 md:w-[230px]">
            <span className="grid h-9 w-9 place-items-center rounded-xl text-sm font-black text-white" style={{ background: BLUE }}>N</span>
            <span className="whitespace-nowrap text-xl font-extrabold" style={{ color: BLUE }}>Netfener AP</span>
          </div>
          <label className="flex min-w-[200px] flex-1 items-center gap-2 rounded-full bg-[#eef1f6] px-4 py-2.5 text-sm text-slate-500 md:max-w-md">
            <Search size={16} aria-hidden="true" />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={T("Denemelerde ara…", "Search mocks…")} className="w-full bg-transparent outline-none placeholder:text-slate-400" />
          </label>
          <div className="ml-auto flex items-center gap-4 text-slate-700">
            <Bell size={20} aria-hidden="true" /><CircleHelp size={20} aria-hidden="true" /><Settings size={20} aria-hidden="true" />
            <span className="ml-2 flex items-center gap-2 text-sm font-medium">{viewerName}<span className="grid h-8 w-8 place-items-center rounded-full text-sm font-bold text-white" style={{ background: BLUE }}>{viewerName.slice(0, 1)}</span></span>
            <SlidersHorizontal size={22} aria-hidden="true" className="ml-2 hidden sm:block" />
          </div>
        </header>

        <div className="flex flex-col md:flex-row">
          {/* Sidebar with the curved top edge */}
          <aside className="order-last w-full shrink-0 px-6 pb-8 pt-10 text-white md:order-none md:w-[240px] md:rounded-tr-[70px]" style={{ background: BLUE }}>
            <span className="flex w-full items-center justify-center gap-2 rounded-full bg-white px-4 py-2.5 text-sm font-bold" style={{ color: BLUE }}><PlayCircle size={16} aria-hidden="true" /> {T("Deneme başlat", "Start a mock")}</span>
            <nav aria-label={T("Prototip menüsü", "Prototype menu")} className="mt-8 grid grid-cols-2 gap-1 md:block md:space-y-1">
              {nav.map((n) => (
                <span key={n.label} className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] ${n.active ? "bg-white/15 font-bold" : "text-white/85"}`}><n.icon size={18} aria-hidden="true" />{n.label}</span>
              ))}
            </nav>
            <div className="mt-10 text-xs">
              <p className="font-bold uppercase tracking-wider text-white/80">{T("Çalışma durumu", "Study details")}</p>
              {[[T("Tamamlanan denemeler", "Mocks completed"), 7, 12, T("12 denemenin 7'si", "7 of 12 mocks")], [T("Bu ay pratik", "Practice this month"), 18, 30, T("30 saatin 18'i", "18 of 30 hours")]].map(([label, n, of, note]) => (
                <div key={String(label)} className="mt-4">
                  <p className="flex items-center gap-2 text-white/90"><BookOpenCheck size={15} aria-hidden="true" /> {label}</p>
                  <div className="mt-2 h-1.5 rounded-full bg-white/25"><div className="h-1.5 rounded-full bg-white" style={{ width: `${(Number(n) / Number(of)) * 100}%` }} /></div>
                  <p className="mt-1.5 text-white/75">{note}</p>
                </div>
              ))}
              <p className="mt-6 inline-flex items-center gap-1.5 font-bold">{T("Planı yükselt", "Upgrade plan")} ↗</p>
            </div>
          </aside>

          {/* Main */}
          <main className="min-w-0 flex-1 px-5 pb-10 pt-8 sm:px-10">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-4">
                <h1 className="text-3xl font-extrabold" style={{ color: BLUE }}>{T("AP denemelerim", "My AP mocks")}</h1>
                <span className="grid h-10 w-10 place-items-center rounded-xl text-white shadow-[0_8px_16px_-6px_rgba(37,99,216,.8)]" style={{ background: BLUE }}><FilePlus2 size={18} aria-hidden="true" /></span>
              </div>
              <div className="flex items-center gap-2">
                <button type="button" aria-label={view === "list" ? T("Kart görünümü", "Grid view") : T("Liste görünümü", "List view")} onClick={() => setView((v) => (v === "list" ? "grid" : "list"))} className="grid h-10 w-10 place-items-center rounded-xl bg-[#eef1f6] text-slate-500">{view === "list" ? <LayoutGrid size={18} /> : <List size={18} />}</button>
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#eef1f6] text-slate-500"><Info size={18} aria-hidden="true" /></span>
              </div>
            </div>

            <h2 className="mt-8 text-sm font-bold uppercase tracking-wide text-slate-800">{T("Hızlı erişim", "Quick access")}</h2>
            <div className="mt-3 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <Folder active label={T("Sınıf sınavları", "Class exams")}>
                <p className="text-[11px] font-bold uppercase tracking-wide">{T("Öğretmenlerin", "Your teachers")}</p>
                <div className="mt-3 flex gap-2">{["M", "E", "C", "A"].map((l) => <Face key={l} l={l} ring="rgba(255,255,255,.8)" />)}</div>
                <p className="mt-6 text-[11px] font-bold uppercase tracking-wide">{T("Sınıf sınavları", "Class exams")}</p>
                <p className="text-sm text-white/85">{T("1 açık · Cuma'ya kadar", "1 open · due Friday")}</p>
              </Folder>
              {[["AP Calculus AB", ["M", "E", "Z"], T("3 deneme · 1 devam ediyor", "3 mocks · 1 in progress")], ["AP Psychology", ["E", "Z", "A"], T("2 deneme · ort. 5", "2 mocks · avg 5")]].map(([subject, faces, note]) => (
                <Folder key={String(subject)} label={String(subject)}>
                  <p className="text-[11px] font-bold uppercase tracking-wide">{T("Sınıf arkadaşların", "Classmates")}</p>
                  <div className="mt-3 flex gap-2">{(faces as string[]).map((l) => <Face key={l} l={l} />)}</div>
                  <p className="mt-6 text-[11px] font-bold uppercase tracking-wide">{T("Ders", "Subject")}</p>
                  <p className="text-sm" style={{ color: BLUE }}>{subject} <span className="text-slate-500">· {note}</span></p>
                </Folder>
              ))}
              <Folder label={T("Son sonuç", "Latest result")}>
                <div className="flex items-start justify-between">
                  <span className="grid h-8 w-8 place-items-center rounded-lg border-2" style={{ borderColor: BLUE, color: BLUE }}><BarChart3 size={15} aria-hidden="true" /></span>
                  <Face l="E" />
                </div>
                <p className="mt-3 border-l-2 pl-2 text-sm" style={{ borderColor: BLUE, color: BLUE }}>{T("Psychology full mock 1 · puan 5", "Psychology full mock 1 · score 5")}</p>
                <p className="mt-4 text-[11px] font-bold uppercase tracking-wide">{T("Son sonuç", "Latest result")}</p>
                <p className="flex items-center gap-1 text-sm text-slate-500"><CalendarClock size={13} aria-hidden="true" /> {T("12 Ara · 16:05", "12 Dec · 16:05")}</p>
              </Folder>
            </div>

            <h2 className="mt-10 text-sm font-bold uppercase tracking-wide text-slate-800">{T("Tüm denemeler", "All mocks")}</h2>
            {view === "list" ? (
              <div className="mt-3 overflow-x-auto">
                <table className="w-full min-w-[720px] text-left text-sm">
                  <thead className="text-[11px] uppercase tracking-wide text-slate-400">
                    <tr><th className="py-2 font-semibold">{T("Ad", "Name")}</th><th className="font-semibold">{T("Öğretmen", "Teacher")}</th><th className="font-semibold">{T("Son işlem", "Last activity")}</th><th className="font-semibold">{T("Durum", "Status")}</th><th className="font-semibold">{T("Süre", "Time")}</th><th /></tr>
                  </thead>
                  <tbody>
                    {rows.map((m) => (
                      <tr key={m.id} onClick={() => setSelected(m.id)} className={`cursor-pointer border-b border-slate-300/70 ${selected === m.id ? "bg-blue-50" : "hover:bg-slate-50"}`}>
                        <td className="py-3 pl-1">
                          <span className="flex items-center gap-3">
                            <span className="grid h-6 w-6 shrink-0 place-items-center rounded-md text-[10px] font-black text-white" style={{ background: m.color }}>{m.subject.replace("AP ", "").slice(0, 1)}</span>
                            <span><span className="block font-medium text-slate-800">{m.name}</span><span className="block text-xs text-slate-400">{m.subject}</span></span>
                          </span>
                        </td>
                        <td><span className="flex -space-x-1">{m.teachers.map((l) => <Face key={l} l={l} size={22} />)}</span></td>
                        <td className="text-slate-500">{L(m.when)}</td>
                        <td><span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${STATUS[m.status].cls}`}>{locale === "tr" ? STATUS[m.status].tr : STATUS[m.status].en}{m.score ? ` · ${m.score}` : ""}</span></td>
                        <td className="text-slate-500">{m.minutes} {T("dk", "min")}</td>
                        <td className="pr-2 text-right">
                          <span className="inline-flex items-center gap-3 text-slate-400">
                            <button type="button" aria-pressed={stars.has(m.id)} aria-label={T("Yıldızla", "Star")} onClick={(e) => { e.stopPropagation(); setStars((s) => { const n = new Set(s); if (n.has(m.id)) n.delete(m.id); else n.add(m.id); return n; }); }}>
                              <Star size={16} className={stars.has(m.id) ? "fill-amber-400 text-amber-400" : ""} />
                            </button>
                            <MoreHorizontal size={16} aria-hidden="true" />
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {rows.length === 0 ? <p className="py-10 text-center text-sm text-slate-400">{T("Eşleşen deneme yok.", "No mocks match.")}</p> : null}
              </div>
            ) : (
              <div className="mt-3 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {rows.map((m) => (
                  <div key={m.id} className="rounded-2xl bg-[#eef2f8] p-4">
                    <span className="grid h-8 w-8 place-items-center rounded-lg text-xs font-black text-white" style={{ background: m.color }}>{m.subject.replace("AP ", "").slice(0, 1)}</span>
                    <p className="mt-3 font-bold text-slate-800">{m.name}</p>
                    <p className="text-xs text-slate-500">{m.subject} · {L(m.when)}</p>
                    <span className={`mt-3 inline-block rounded-full px-2.5 py-1 text-xs font-semibold ${STATUS[m.status].cls}`}>{locale === "tr" ? STATUS[m.status].tr : STATUS[m.status].en}{m.score ? ` · ${m.score}` : ""}</span>
                  </div>
                ))}
              </div>
            )}

            <p className="mt-10 text-center text-xs text-slate-400">{T("Bu sayfa yalnızca tasarım önizlemesidir. Gerçek AP panelin değişmedi; veriler örnektir.", "This page is a design preview only. The real AP dashboard is unchanged; the data is sample data.")} <Link href="/admin" className="font-semibold underline" style={{ color: BLUE }}>{T("Çık", "Exit")}</Link></p>
          </main>
        </div>
      </div>
    </div>
  );
}
