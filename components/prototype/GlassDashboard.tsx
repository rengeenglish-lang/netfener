"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Bell, BookOpen, CalendarClock, CheckCheck, Flame, GraduationCap, Headphones, LogOut, MessageSquare, Mic, PenLine, Sparkles, Star, Trophy } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { t, type Locale } from "@/lib/i18n";

/**
 * Design prototype only: the student dashboard in a dark frosted-glass style with neon edges.
 * Everything here is sample data held in the browser; nothing is read from or saved to an account.
 */

type Tab = "all" | "important" | "comments";
type Alert = { id: number; kind: "important" | "comment" | "info"; icon: LucideIcon; hue: string; title: [string, string]; text: [string, string]; time: string; unread: boolean };

const ALERTS: Alert[] = [
  { id: 1, kind: "important", icon: CalendarClock, hue: "from-sky-400 to-blue-600", title: ["Deneme sınavı yarın", "Mock exam tomorrow"], text: ["IELTS Academic Deneme 7 · Cumartesi 10:00", "IELTS Academic Mock 7 · Saturday 10:00"], time: "09:12", unread: true },
  { id: 2, kind: "comment", icon: MessageSquare, hue: "from-amber-400 to-orange-600", title: ["Öğretmen yorumu", "Teacher feedback"], text: ["Writing Task 2: “Paragraf geçişlerin çok daha iyi.”", "Writing Task 2: “Your paragraph links are much better.”"], time: "08:47", unread: true },
  { id: 3, kind: "info", icon: Flame, hue: "from-pink-400 to-fuchsia-600", title: ["12 günlük seri", "12-day streak"], text: ["Seriyi korumak için bugün 10 dakika pratik yap.", "Practise 10 minutes today to keep it going."], time: "08:00", unread: false },
  { id: 4, kind: "important", icon: GraduationCap, hue: "from-violet-400 to-indigo-600", title: ["Canlı ders 18:30'da", "Live lesson at 18:30"], text: ["Konuşma pratiği · Mehmet Öğretmen", "Speaking practice · Mehmet Teacher"], time: "Dün", unread: false },
  { id: 5, kind: "comment", icon: Mic, hue: "from-emerald-400 to-green-600", title: ["Konuşma puanın hazır", "Speaking score ready"], text: ["Part 2 için 6.5 · akıcılık notlarına bak.", "6.5 for Part 2 · see the fluency notes."], time: "Dün", unread: false },
];

const TODAY: { icon: LucideIcon; label: [string, string]; value: string; glow: string }[] = [
  { icon: Flame, label: ["Seri", "Streak"], value: "12 gün", glow: "bg-orange-400" },
  { icon: BookOpen, label: ["Öğrenilen kelime", "Words learned"], value: "1,248", glow: "bg-cyan-400" },
  { icon: Headphones, label: ["Bu hafta pratik", "Practice this week"], value: "3 sa 40 dk", glow: "bg-fuchsia-400" },
  { icon: Trophy, label: ["Tamamlanan deneme", "Mocks completed"], value: "14", glow: "bg-violet-400" },
  { icon: Star, label: ["Kazanılan rozet", "Badges earned"], value: "23", glow: "bg-emerald-400" },
];

const SKILLS: { name: [string, string]; band: number; color: string }[] = [
  { name: ["Dinleme", "Listening"], band: 7, color: "#22d3ee" },
  { name: ["Okuma", "Reading"], band: 6.5, color: "#a78bfa" },
  { name: ["Yazma", "Writing"], band: 6, color: "#fb923c" },
  { name: ["Konuşma", "Speaking"], band: 6.5, color: "#f472b6" },
];

const CONTINUE: { icon: LucideIcon; hue: string; title: [string, string]; sub: [string, string]; pct: number }[] = [
  { icon: PenLine, hue: "from-amber-400 to-orange-600", title: ["Writing Task 1: grafikler", "Writing Task 1: graphs"], sub: ["Ders 4 / 9", "Lesson 4 of 9"], pct: 44 },
  { icon: BookOpen, hue: "from-sky-400 to-blue-600", title: ["B2 deyimler: risk ve kararlar", "B2 idioms: risk and decisions"], sub: ["8 deyim · 6 oyun", "8 idioms · 6 games"], pct: 70 },
  { icon: Headphones, hue: "from-pink-400 to-fuchsia-600", title: ["IELTS Dinleme Testi 6", "IELTS Listening Test 6"], sub: ["Bölüm 3 / 4", "Section 3 of 4"], pct: 62 },
];

/** A half-circle gauge with a rainbow arc, like the dial in the reference picture. */
function Gauge({ value, max }: { value: number; max: number }) {
  const r = 80;
  const len = Math.PI * r;
  const shown = Math.min(1, value / max) * len;
  return (
    <svg viewBox="0 0 200 120" className="w-full max-w-[260px]" role="img" aria-label={`${value} / ${max}`}>
      <defs>
        <linearGradient id="gauge" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0%" stopColor="#22d3ee" />
          <stop offset="35%" stopColor="#4ade80" />
          <stop offset="65%" stopColor="#facc15" />
          <stop offset="100%" stopColor="#f43f5e" />
        </linearGradient>
        <filter id="gaugeGlow" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="4" /></filter>
      </defs>
      <path d="M20 105 A80 80 0 0 1 180 105" fill="none" stroke="rgba(255,255,255,.08)" strokeWidth="16" strokeLinecap="round" />
      <path d="M20 105 A80 80 0 0 1 180 105" fill="none" stroke="url(#gauge)" strokeWidth="16" strokeLinecap="round" strokeDasharray={`${shown} ${len}`} filter="url(#gaugeGlow)" opacity=".55" />
      <path d="M20 105 A80 80 0 0 1 180 105" fill="none" stroke="url(#gauge)" strokeWidth="14" strokeLinecap="round" strokeDasharray={`${shown} ${len}`} />
      <text x="100" y="92" textAnchor="middle" fill="white" fontSize="34" fontWeight="800">{value}</text>
      <text x="100" y="112" textAnchor="middle" fill="rgba(255,255,255,.55)" fontSize="11">/ {max}</text>
    </svg>
  );
}

const glass = "rounded-[28px] border border-white/15 bg-white/[0.07] shadow-[inset_0_1px_0_rgba(255,255,255,.18),0_30px_80px_-20px_rgba(0,0,0,.8)] backdrop-blur-2xl";

export function GlassDashboard({ locale, viewerName }: { locale: Locale; viewerName: string }) {
  const L = (pair: [string, string]) => t(locale, pair[0], pair[1]);
  const T = (tr: string, en: string) => t(locale, tr, en);
  const [tab, setTab] = useState<Tab>("all");
  const [alerts, setAlerts] = useState(ALERTS);
  const shown = useMemo(() => alerts.filter((a) => tab === "all" || (tab === "important" ? a.kind === "important" : a.kind === "comment")), [alerts, tab]);
  const unread = alerts.filter((a) => a.unread).length;
  const tabs: { id: Tab; label: string }[] = [{ id: "all", label: T("Tümü", "All") }, { id: "important", label: T("Önemli", "Important") }, { id: "comments", label: T("Yorumlar", "Comments") }];

  return (
    <div className="fixed inset-0 z-[70] overflow-y-auto bg-[#0a0b10] text-white" style={{ fontFamily: "var(--font-body, Inter, system-ui, sans-serif)" }}>
      <style>{`
        @keyframes nf-pulse { 0%,100% { opacity:.55 } 50% { opacity:1 } }
        @keyframes nf-float { 0%,100% { transform: translateY(0) } 50% { transform: translateY(-6px) } }
        .nf-pulse { animation: nf-pulse 3.2s ease-in-out infinite }
        .nf-float { animation: nf-float 7s ease-in-out infinite }
        @media (prefers-reduced-motion: reduce) { .nf-pulse, .nf-float { animation: none } }
        @media (min-width: 1024px) { .nf-tilt { transform: perspective(2400px) rotateY(-5deg) rotateX(1.5deg) scale(.96); transform-origin: left center } }
      `}</style>

      {/* Background light strips, as in the reference picture */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -left-40 top-1/3 h-24 w-[60vw] rotate-[-4deg] bg-gradient-to-r from-rose-500/50 via-fuchsia-500/30 to-transparent blur-3xl nf-pulse" />
        <div className="absolute -left-20 top-[60%] h-16 w-[45vw] rotate-[3deg] bg-gradient-to-r from-orange-500/40 via-pink-500/20 to-transparent blur-3xl nf-pulse" style={{ animationDelay: "1.2s" }} />
        <div className="absolute right-[-10%] top-[8%] h-72 w-72 rounded-full bg-violet-600/25 blur-[100px]" />
        <div className="absolute bottom-[-10%] right-[20%] h-80 w-80 rounded-full bg-cyan-500/15 blur-[110px]" />
      </div>

      <div className="relative mx-auto max-w-[1380px] px-4 pb-16 pt-5 sm:px-8">
        {/* Top bar */}
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-2xl bg-gradient-to-br from-rose-500 to-orange-400 text-lg font-black shadow-[0_0_24px_rgba(244,63,94,.55)]">N</span>
            <span className="text-lg font-extrabold tracking-tight">Netfener</span>
            <span className="rounded-full border border-amber-300/40 bg-amber-300/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-amber-200">{T("Prototip · örnek veriler", "Prototype · sample data")}</span>
          </div>
          <Link href="/admin" className="inline-flex items-center gap-2 rounded-full bg-gradient-to-b from-orange-400 to-rose-500 px-5 py-2 text-sm font-bold shadow-[0_0_28px_rgba(251,113,133,.55),inset_0_1px_0_rgba(255,255,255,.4)] transition hover:brightness-110">
            <LogOut size={16} aria-hidden="true" /> {T("Çık", "Exit")}
          </Link>
        </header>

        {/* Main frame */}
        <section className={`nf-tilt relative mt-6 ${glass} p-4 sm:p-8`}>
          <span aria-hidden="true" className="absolute inset-y-6 -left-px w-[3px] rounded-full bg-gradient-to-b from-rose-500 via-fuchsia-500 to-orange-400 shadow-[0_0_18px_4px_rgba(244,63,94,.55)]" />
          <span aria-hidden="true" className="absolute -top-px left-16 h-[3px] w-40 rounded-full bg-gradient-to-r from-orange-400 to-amber-300 shadow-[0_0_14px_3px_rgba(251,146,60,.6)]" />

          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-white/50">{T(`Merhaba ${viewerName},`, `Hello ${viewerName},`)}</p>
              <h1 className="text-4xl font-black tracking-tight drop-shadow-[0_2px_12px_rgba(255,255,255,.15)] sm:text-5xl">{T("Panelim", "My dashboard")}</h1>
            </div>
            <div className="flex items-center gap-3">
              <span className="hidden items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-sm text-white/70 sm:inline-flex"><Sparkles size={15} aria-hidden="true" className="text-cyan-300" /> IELTS Academic · 6.5 → 7.0</span>
              <button type="button" onClick={() => setAlerts([])} className="rounded-full bg-gradient-to-b from-orange-400 to-rose-500 px-5 py-2 text-sm font-bold shadow-[0_0_28px_rgba(251,113,133,.55),inset_0_1px_0_rgba(255,255,255,.4)] transition hover:brightness-110">
                {T("Tümünü temizle", "Clear all")}
              </button>
            </div>
          </div>

          <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,.9fr)_minmax(0,1fr)]">
            {/* Alerts panel */}
            <div className={`relative min-w-0 ${glass} border-orange-300/25 bg-white/[0.09] p-4 shadow-[0_0_0_1px_rgba(251,146,60,.12),0_0_40px_-10px_rgba(251,146,60,.45)] nf-float`}>
              {["top-24 bg-orange-400", "top-44 bg-cyan-400", "top-64 bg-orange-300", "top-[21rem] bg-violet-400", "top-[26rem] bg-cyan-300"].map((c) => (
                <span key={c} aria-hidden="true" className={`absolute -left-[5px] h-7 w-[6px] rounded-full ${c} shadow-[0_0_14px_2px_currentColor] nf-pulse`} />
              ))}
              <div className="flex items-center justify-between gap-2">
                <div role="tablist" aria-label={T("Bildirimler", "Alerts")} className="flex flex-wrap gap-2">
                  {tabs.map((x) => (
                    <button key={x.id} role="tab" aria-selected={tab === x.id} onClick={() => setTab(x.id)} className={`relative rounded-full border px-3 py-1.5 text-sm sm:px-4 sm:py-2 font-semibold transition ${tab === x.id ? "border-white/25 bg-white/15 text-white" : "border-white/10 bg-white/[0.03] text-white/60 hover:text-white"}`}>
                      {x.label}
                      {tab === x.id ? <span aria-hidden="true" className="absolute inset-x-4 -bottom-[3px] h-[3px] rounded-full bg-gradient-to-r from-fuchsia-500 via-violet-400 to-orange-400" /> : null}
                    </button>
                  ))}
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-400/15 px-2.5 py-1 text-xs font-bold text-emerald-300"><Bell size={13} aria-hidden="true" /> {unread}</span>
              </div>

              <ul className="mt-3 divide-y divide-white/10">
                {shown.length === 0 ? <li className="py-14 text-center text-sm text-white/50">{T("Yeni bildirim yok.", "No new alerts.")}</li> : null}
                {shown.map((a) => (
                  <li key={a.id}>
                    <button type="button" onClick={() => setAlerts((all) => all.map((x) => (x.id === a.id ? { ...x, unread: false } : x)))} className="flex w-full items-center gap-3 rounded-2xl px-1 py-4 sm:gap-4 sm:px-2 text-left transition hover:bg-white/[0.06]">
                      <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-br ${a.hue} shadow-[inset_0_1px_0_rgba(255,255,255,.45),0_8px_20px_-6px_rgba(0,0,0,.6)]`}><a.icon size={22} aria-hidden="true" /></span>
                      <span className="min-w-0 flex-1">
                        <span className="block font-bold">{L(a.title)}</span>
                        <span className="block truncate text-sm text-white/55">{L(a.text)}</span>
                        <span className="block text-xs text-white/35">{a.time === "Dün" ? T("Dün", "Yesterday") : a.time}</span>
                      </span>
                      {a.unread ? <span aria-label={T("okunmadı", "unread")} className="h-3 w-3 shrink-0 rounded-full bg-emerald-400 shadow-[0_0_12px_3px_rgba(52,211,153,.7)]" /> : <span aria-hidden="true" className="h-3 w-3 shrink-0 rounded-full border border-white/20" />}
                    </button>
                  </li>
                ))}
              </ul>

              <div className="mt-2 flex items-center justify-between border-t border-white/10 pt-4">
                <button type="button" onClick={() => setAlerts((all) => all.map((x) => ({ ...x, unread: false })))} className="inline-flex items-center gap-1.5 text-sm font-bold text-emerald-300 hover:text-emerald-200"><CheckCheck size={16} aria-hidden="true" /> {T("Hepsini okundu yap", "Mark all read")}</button>
                <span className="rounded-full bg-gradient-to-b from-orange-400 to-rose-500 px-5 py-2 text-sm font-bold shadow-[0_0_24px_rgba(251,113,133,.5),inset_0_1px_0_rgba(255,255,255,.4)]">{T("Gelen kutusu", "Inbox")}</span>
              </div>
            </div>

            {/* Today */}
            <div className={`min-w-0 ${glass} p-5`}>
              <p className="text-xs font-bold uppercase tracking-[.2em] text-white/40">{T("Bugün", "Today")}</p>
              <ul className="mt-3 divide-y divide-white/10">
                {TODAY.map((row) => (
                  <li key={row.label[1]} className="flex items-center gap-3 py-4">
                    <span className="relative grid h-10 w-10 place-items-center rounded-xl bg-white/[0.06]">
                      <span aria-hidden="true" className={`absolute -left-[3px] h-5 w-[3px] rounded-full ${row.glow} shadow-[0_0_10px_2px_currentColor]`} />
                      <row.icon size={18} aria-hidden="true" className="text-white/80" />
                    </span>
                    <span className="flex-1 text-sm text-white/60">{L(row.label)}</span>
                    <span className="text-lg font-extrabold tabular-nums text-white/90">{row.value === "12 gün" ? T("12 gün", "12 days") : row.value === "3 sa 40 dk" ? T("3 sa 40 dk", "3 h 40 min") : row.value}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-2 rounded-2xl border border-white/10 bg-gradient-to-br from-violet-500/20 to-cyan-500/10 p-4">
                <p className="text-sm font-bold">{T("Sonraki deneme", "Next mock exam")}</p>
                <p className="mt-1 text-2xl font-black">{T("Cmt 10:00", "Sat 10:00")}</p>
                <p className="text-xs text-white/50">IELTS Academic · {T("Deneme 7", "Mock 7")}</p>
              </div>
            </div>

            {/* Score gauge */}
            <div className={`min-w-0 ${glass} flex flex-col p-5`}>
              <p className="text-xs font-bold uppercase tracking-[.2em] text-white/40">{T("Tahmini puan", "Predicted score")}</p>
              <p className="mt-1 text-sm text-white/60">{T("Son 3 denemeye göre", "Based on your last 3 mocks")}</p>
              <div className="mt-4 grid place-items-center rounded-3xl bg-gradient-to-br from-fuchsia-600/25 via-violet-700/20 to-indigo-800/20 p-4">
                <Gauge value={6.5} max={9} />
              </div>
              <ul className="mt-5 space-y-3">
                {SKILLS.map((s) => (
                  <li key={s.name[1]}>
                    <div className="flex justify-between text-sm"><span className="text-white/70">{L(s.name)}</span><span className="font-bold tabular-nums">{s.band}</span></div>
                    <div className="mt-1 h-2 rounded-full bg-white/10"><div className="h-2 rounded-full" style={{ width: `${(s.band / 9) * 100}%`, background: s.color, boxShadow: `0 0 12px ${s.color}` }} /></div>
                  </li>
                ))}
              </ul>
              <div className="mt-auto flex items-center gap-2 pt-5" aria-hidden="true">
                {SKILLS.map((s) => <span key={s.color} className="h-3 w-3 rounded-full" style={{ background: s.color, boxShadow: `0 0 8px ${s.color}` }} />)}
              </div>
            </div>
          </div>

          {/* Continue learning */}
          <h2 className="mt-10 text-xl font-extrabold">{T("Kaldığın yerden devam et", "Continue where you left off")}</h2>
          <div className="mt-4 grid gap-4 md:grid-cols-3">
            {CONTINUE.map((c) => (
              <div key={c.title[1]} className={`${glass} group p-5 transition hover:bg-white/[0.11]`}>
                <div className="flex items-center gap-3">
                  <span className={`grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br ${c.hue} shadow-[inset_0_1px_0_rgba(255,255,255,.45)]`}><c.icon size={20} aria-hidden="true" /></span>
                  <div className="min-w-0"><p className="truncate font-bold">{L(c.title)}</p><p className="text-xs text-white/50">{L(c.sub)}</p></div>
                </div>
                <div className="mt-4 h-2 rounded-full bg-white/10"><div className="h-2 rounded-full bg-gradient-to-r from-cyan-400 via-violet-400 to-fuchsia-500 shadow-[0_0_12px_rgba(167,139,250,.8)]" style={{ width: `${c.pct}%` }} /></div>
                <p className="mt-2 text-right text-xs font-semibold text-white/50">{c.pct}%</p>
              </div>
            ))}
          </div>
        </section>

        <p className="mt-6 text-center text-xs text-white/35">{T("Bu sayfa yalnızca tasarım önizlemesidir. Gerçek paneller değişmedi; veriler örnektir.", "This page is a design preview only. The real dashboards are unchanged; the data is sample data.")}</p>
      </div>
    </div>
  );
}
