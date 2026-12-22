"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Award, BarChart3, Bell, BookMarked, BookOpen, CalendarDays, CircleHelp, ClipboardCheck, FilePlus2, Gauge, GraduationCap, Headphones, Info, LayoutGrid, List, MessageSquare, MoreHorizontal, PenLine, PlayCircle, Search, Settings, SlidersHorizontal, Sparkles, Star, Users, Video } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { t, type Locale } from "@/lib/i18n";

/**
 * Design prototypes only: the general Netfener student and teacher dashboards in a bright blue
 * "file drive" style (same look as /prototype/ap-dashboard). Sample data, held in the browser;
 * nothing is read from or saved to an account.
 */

const BLUE = "#2563d8";
type Pair = [string, string];

const FACES: Record<string, [string, string]> = { M: ["#fde68a", "#92400e"], E: ["#bbf7d0", "#166534"], C: ["#fed7aa", "#9a3412"], A: ["#fecaca", "#991b1b"], Z: ["#ddd6fe", "#5b21b6"], B: ["#bae6fd", "#075985"], S: ["#fbcfe8", "#9d174d"], K: ["#e5e7eb", "#374151"] };

function Face({ l, size = 32, ring = "white" }: { l: string; size?: number; ring?: string }) {
  const [bg, fg] = FACES[l] ?? FACES.K;
  return <span className="grid shrink-0 place-items-center rounded-full font-bold" style={{ width: size, height: size, background: bg, color: fg, fontSize: size * 0.38, boxShadow: `0 0 0 2px ${ring}` }}>{l}</span>;
}

/** A folder-shaped card with a raised tab on its top edge. */
function Folder({ active, children, label }: { active?: boolean; children: React.ReactNode; label: string }) {
  return (
    <div className="relative pt-4" aria-label={label}>
      <span aria-hidden="true" className={`absolute left-[44%] top-0 h-6 w-[56%] rounded-tl-[28px] rounded-tr-2xl ${active ? "" : "bg-[#eef2f8]"}`} style={active ? { background: BLUE } : undefined} />
      <div className={`relative h-full rounded-2xl p-4 ${active ? "text-white shadow-[0_18px_30px_-14px_rgba(37,99,216,.8)]" : "bg-[#eef2f8] text-slate-800"}`} style={active ? { background: BLUE } : undefined}>{children}</div>
    </div>
  );
}

type Card = { active?: boolean; kicker: Pair; faces?: string[]; label: Pair; value: Pair; icon?: LucideIcon; quote?: Pair };
type Row = { id: string; badge: string; color: string; title: string; sub: Pair; faces: string[]; when: Pair; status: { label: Pair; cls: string }; extra: string };
type Config = {
  title: Pair; start: Pair; startIcon: LucideIcon; addIcon: LucideIcon; search: Pair;
  nav: { icon: LucideIcon; label: Pair; active?: boolean }[];
  details: { label: Pair; n: number; of: number; note: Pair }[]; upgrade: Pair; role: Pair;
  cards: Card[]; tableTitle: Pair; columns: [Pair, Pair, Pair, Pair, Pair]; rows: Row[];
};

function DriveShell({ locale, viewerName, c }: { locale: Locale; viewerName: string; c: Config }) {
  const L = (p: Pair) => t(locale, p[0], p[1]);
  const T = (tr: string, en: string) => t(locale, tr, en);
  const lc = locale === "tr" ? "tr" : "en";
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(c.rows[0]?.id ?? "");
  const [view, setView] = useState<"list" | "grid">("list");
  const [stars, setStars] = useState<Set<string>>(() => new Set([c.rows[0]?.id ?? ""]));
  const rows = useMemo(() => c.rows.filter((r) => `${r.title} ${r.sub.join(" ")}`.toLocaleLowerCase(lc).includes(query.toLocaleLowerCase(lc))), [c.rows, query, lc]);
  const Start = c.startIcon;
  const Add = c.addIcon;

  return (
    <div className="fixed inset-0 z-[70] overflow-y-auto p-3 sm:p-8" style={{ background: BLUE }}>
      <div className="mx-auto max-w-[1280px] overflow-hidden rounded-[40px] bg-white shadow-[0_40px_80px_-30px_rgba(0,0,0,.45)]">
        <header className="flex flex-wrap items-center gap-4 px-6 py-5 sm:px-8">
          <div className="flex w-full items-center gap-2 md:w-[230px]">
            <span className="grid h-9 w-9 place-items-center rounded-xl text-sm font-black text-white" style={{ background: BLUE }}>N</span>
            <span className="whitespace-nowrap text-xl font-extrabold" style={{ color: BLUE }}>Netfener</span>
            <span className="whitespace-nowrap rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-amber-800">{T("Prototip", "Prototype")}</span>
          </div>
          <label className="flex min-w-[200px] flex-1 items-center gap-2 rounded-full bg-[#eef1f6] px-4 py-2.5 text-sm text-slate-500 md:max-w-md">
            <Search size={16} aria-hidden="true" />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={L(c.search)} className="w-full bg-transparent outline-none placeholder:text-slate-400" />
          </label>
          <div className="ml-auto flex items-center gap-4 text-slate-700">
            <Bell size={20} aria-hidden="true" /><CircleHelp size={20} aria-hidden="true" /><Settings size={20} aria-hidden="true" />
            <span className="ml-2 flex items-center gap-2 text-sm font-medium"><span className="leading-tight">{viewerName}<span className="block text-[10px] text-slate-400">{L(c.role)}</span></span><span className="grid h-8 w-8 place-items-center rounded-full text-sm font-bold text-white" style={{ background: BLUE }}>{viewerName.slice(0, 1)}</span></span>
            <SlidersHorizontal size={22} aria-hidden="true" className="ml-2 hidden sm:block" />
          </div>
        </header>

        <div className="flex flex-col md:flex-row">
          <aside className="order-last w-full shrink-0 px-6 pb-8 pt-10 text-white md:order-none md:w-[240px] md:rounded-tr-[70px]" style={{ background: BLUE }}>
            <span className="flex w-full items-center justify-center gap-2 rounded-full bg-white px-4 py-2.5 text-sm font-bold" style={{ color: BLUE }}><Start size={16} aria-hidden="true" /> {L(c.start)}</span>
            <nav aria-label={T("Prototip menüsü", "Prototype menu")} className="mt-8 grid grid-cols-2 gap-1 md:block md:space-y-1">
              {c.nav.map((n) => <span key={n.label[1]} className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] ${n.active ? "bg-white/15 font-bold" : "text-white/85"}`}><n.icon size={18} aria-hidden="true" />{L(n.label)}</span>)}
            </nav>
            <div className="mt-10 text-xs">
              <p className="font-bold uppercase tracking-wider text-white/80">{T("Bu hafta", "This week")}</p>
              {c.details.map((d) => (
                <div key={d.label[1]} className="mt-4">
                  <p className="flex items-center gap-2 text-white/90"><Gauge size={15} aria-hidden="true" /> {L(d.label)}</p>
                  <div className="mt-2 h-1.5 rounded-full bg-white/25"><div className="h-1.5 rounded-full bg-white" style={{ width: `${(d.n / d.of) * 100}%` }} /></div>
                  <p className="mt-1.5 text-white/75">{L(d.note)}</p>
                </div>
              ))}
              <p className="mt-6 inline-flex items-center gap-1.5 font-bold">{L(c.upgrade)} ↗</p>
            </div>
          </aside>

          <main className="min-w-0 flex-1 px-5 pb-10 pt-8 sm:px-10">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-4">
                <h1 className="text-3xl font-extrabold" style={{ color: BLUE }}>{L(c.title)}</h1>
                <span className="grid h-10 w-10 place-items-center rounded-xl text-white shadow-[0_8px_16px_-6px_rgba(37,99,216,.8)]" style={{ background: BLUE }}><Add size={18} aria-hidden="true" /></span>
              </div>
              <div className="flex items-center gap-2">
                <button type="button" aria-label={view === "list" ? T("Kart görünümü", "Grid view") : T("Liste görünümü", "List view")} onClick={() => setView((v) => (v === "list" ? "grid" : "list"))} className="grid h-10 w-10 place-items-center rounded-xl bg-[#eef1f6] text-slate-500">{view === "list" ? <LayoutGrid size={18} /> : <List size={18} />}</button>
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#eef1f6] text-slate-500"><Info size={18} aria-hidden="true" /></span>
              </div>
            </div>

            <h2 className="mt-8 text-sm font-bold uppercase tracking-wide text-slate-800">{T("Hızlı erişim", "Quick access")}</h2>
            <div className="mt-3 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {c.cards.map((card) => (
                <Folder key={card.label[1]} active={card.active} label={L(card.label)}>
                  {card.quote ? (
                    <>
                      <div className="flex items-start justify-between">
                        {card.icon ? <span className="grid h-8 w-8 place-items-center rounded-lg border-2" style={{ borderColor: BLUE, color: BLUE }}><card.icon size={15} aria-hidden="true" /></span> : <span />}
                        {card.faces?.[0] ? <Face l={card.faces[0]} /> : null}
                      </div>
                      <p className="mt-3 border-l-2 pl-2 text-sm" style={{ borderColor: BLUE, color: BLUE }}>{L(card.quote)}</p>
                    </>
                  ) : (
                    <>
                      <p className="text-[11px] font-bold uppercase tracking-wide">{L(card.kicker)}</p>
                      <div className="mt-3 flex gap-2">{(card.faces ?? []).map((l) => <Face key={l} l={l} ring={card.active ? "rgba(255,255,255,.8)" : "white"} />)}</div>
                    </>
                  )}
                  <p className="mt-5 text-[11px] font-bold uppercase tracking-wide">{L(card.label)}</p>
                  <p className={`text-sm ${card.active ? "text-white/85" : ""}`} style={card.active ? undefined : { color: card.quote ? undefined : BLUE }}>{L(card.value)}</p>
                </Folder>
              ))}
            </div>

            <h2 className="mt-10 text-sm font-bold uppercase tracking-wide text-slate-800">{L(c.tableTitle)}</h2>
            {view === "list" ? (
              <div className="mt-3 overflow-x-auto">
                <table className="w-full min-w-[720px] text-left text-sm">
                  <thead className="text-[11px] uppercase tracking-wide text-slate-400">
                    <tr>{c.columns.map((col) => <th key={col[1]} className="py-2 font-semibold">{L(col)}</th>)}<th /></tr>
                  </thead>
                  <tbody>
                    {rows.map((r) => (
                      <tr key={r.id} onClick={() => setSelected(r.id)} className={`cursor-pointer border-b border-slate-300/70 ${selected === r.id ? "bg-blue-50" : "hover:bg-slate-50"}`}>
                        <td className="py-3 pl-1">
                          <span className="flex items-center gap-3">
                            <span className="grid h-6 w-6 shrink-0 place-items-center rounded-md text-[10px] font-black text-white" style={{ background: r.color }}>{r.badge}</span>
                            <span><span className="block font-medium text-slate-800">{r.title}</span><span className="block text-xs text-slate-400">{L(r.sub)}</span></span>
                          </span>
                        </td>
                        <td><span className="flex -space-x-1">{r.faces.map((l) => <Face key={l} l={l} size={22} />)}</span></td>
                        <td className="text-slate-500">{L(r.when)}</td>
                        <td><span className={`whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${r.status.cls}`}>{L(r.status.label)}</span></td>
                        <td className="text-slate-500">{r.extra}</td>
                        <td className="pr-2 text-right">
                          <span className="inline-flex items-center gap-3 text-slate-400">
                            <button type="button" aria-pressed={stars.has(r.id)} aria-label={T("Yıldızla", "Star")} onClick={(e) => { e.stopPropagation(); setStars((s) => { const n = new Set(s); if (n.has(r.id)) n.delete(r.id); else n.add(r.id); return n; }); }}>
                              <Star size={16} className={stars.has(r.id) ? "fill-amber-400 text-amber-400" : ""} />
                            </button>
                            <MoreHorizontal size={16} aria-hidden="true" />
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {rows.length === 0 ? <p className="py-10 text-center text-sm text-slate-400">{T("Eşleşen kayıt yok.", "Nothing matches.")}</p> : null}
              </div>
            ) : (
              <div className="mt-3 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {rows.map((r) => (
                  <div key={r.id} className="rounded-2xl bg-[#eef2f8] p-4">
                    <span className="grid h-8 w-8 place-items-center rounded-lg text-xs font-black text-white" style={{ background: r.color }}>{r.badge}</span>
                    <p className="mt-3 font-bold text-slate-800">{r.title}</p>
                    <p className="text-xs text-slate-500">{L(r.sub)} · {L(r.when)}</p>
                    <span className={`mt-3 inline-block rounded-full px-2.5 py-1 text-xs font-semibold ${r.status.cls}`}>{L(r.status.label)}</span>
                  </div>
                ))}
              </div>
            )}

            <p className="mt-10 text-center text-xs text-slate-400">{T("Bu sayfa yalnızca tasarım önizlemesidir. Gerçek panel değişmedi; veriler örnektir.", "This page is a design preview only. The real dashboard is unchanged; the data is sample data.")} <Link href="/admin" className="font-semibold underline" style={{ color: BLUE }}>{T("Çık", "Exit")}</Link></p>
          </main>
        </div>
      </div>
    </div>
  );
}

const S = {
  done: "bg-emerald-50 text-emerald-700", progress: "bg-blue-50 text-blue-700", todo: "bg-slate-100 text-slate-600",
  due: "bg-amber-50 text-amber-700", alert: "bg-red-50 text-red-700",
};

const STUDENT: Config = {
  title: ["Panelim", "My dashboard"], start: ["Pratiğe başla", "Start practising"], startIcon: PlayCircle, addIcon: FilePlus2,
  search: ["Sınav, ders veya kelime ara…", "Search exams, lessons or words…"], role: ["Öğrenci", "Student"], upgrade: ["Planı yükselt", "Upgrade plan"],
  nav: [
    { icon: LayoutGrid, label: ["Genel bakış", "Overview"], active: true },
    { icon: GraduationCap, label: ["Sınavlarım", "My exams"] },
    { icon: Sparkles, label: ["İngilizce pratik", "English practice"] },
    { icon: BookMarked, label: ["Kelime Motoru", "Kelime Motoru"] },
    { icon: Video, label: ["Derslerim", "My lessons"] },
    { icon: BookOpen, label: ["E-kitaplar", "E-books"] },
    { icon: Award, label: ["Başarılar", "Achievements"] },
    { icon: MessageSquare, label: ["Mesajlar", "Messages"] },
  ],
  details: [
    { label: ["Haftalık hedef", "Weekly goal"], n: 3.7, of: 5, note: ["5 saatin 3 sa 40 dk'sı", "3 h 40 min of 5 h"] },
    { label: ["Öğrenilen kelime", "Words learned"], n: 1248, of: 2000, note: ["2.000 kelimenin 1.248'i", "1,248 of 2,000 words"] },
  ],
  cards: [
    { active: true, kicker: ["Öğretmenlerin", "Your teachers"], faces: ["M", "E", "A"], label: ["Canlı dersler", "Live lessons"], value: ["Bugün 18:30 · Konuşma pratiği", "Today 18:30 · Speaking practice"] },
    { kicker: ["Sınıf arkadaşların", "Study group"], faces: ["B", "S", "Z"], label: ["IELTS Academic", "IELTS Academic"], value: ["7 deneme · hedef 7.0", "7 mocks · target 7.0"] },
    { kicker: ["Bu haftaki set", "This week's set"], faces: ["K"], label: ["Kelime Motoru", "Kelime Motoru"], value: ["B2 · Set 14 · 24 kelime", "B2 · Set 14 · 24 words"] },
    { kicker: ["Geri bildirim", "Feedback"], icon: PenLine, faces: ["E"], quote: ["“Paragraf geçişlerin çok daha iyi.” · Writing Task 2", "“Your paragraph links are much better.” · Writing Task 2"], label: ["Son geri bildirim", "Latest feedback"], value: ["Dün · 18:20", "Yesterday · 18:20"] },
  ],
  tableTitle: ["Son çalışmalar", "Recent activity"],
  columns: [["Ad", "Name"], ["Öğretmen", "Teacher"], ["Son işlem", "Last activity"], ["Durum", "Status"], ["Süre", "Time"]],
  rows: [
    { id: "s1", badge: "L", color: "#3b82f6", title: "IELTS Listening Test 6", sub: ["IELTS Academic · Dinleme", "IELTS Academic · Listening"], faces: ["M"], when: ["Bugün · 09:40", "Today · 09:40"], status: { label: ["Devam ediyor · Bölüm 3", "In progress · Section 3"], cls: S.progress }, extra: "30 min" },
    { id: "s2", badge: "W", color: "#f97316", title: "Writing Task 2 · Technology essay", sub: ["IELTS Academic · Yazma", "IELTS Academic · Writing"], faces: ["E"], when: ["Dün · 18:20", "Yesterday · 18:20"], status: { label: ["Değerlendirildi · 6.5", "Marked · 6.5"], cls: S.done }, extra: "40 min" },
    { id: "s3", badge: "K", color: "#8b5cf6", title: "Kelime Motoru · B2 Set 14", sub: ["Kelime · 24 kelime, 6 oyun", "Vocabulary · 24 words, 6 games"], faces: ["K"], when: ["Dün · 08:05", "Yesterday · 08:05"], status: { label: ["%70 tamam", "70% done"], cls: S.progress }, extra: "15 min" },
    { id: "s4", badge: "G", color: "#16a34a", title: "Grammar · Mixed conditionals", sub: ["İngilizce pratik · B2", "English practice · B2"], faces: ["A"], when: ["14 Ara · 20:10", "14 Dec · 20:10"], status: { label: ["Bitti · 9/10", "Done · 9/10"], cls: S.done }, extra: "12 min" },
    { id: "s5", badge: "S", color: "#ec4899", title: "Speaking Part 2 · Describe a place", sub: ["IELTS Academic · Konuşma", "IELTS Academic · Speaking"], faces: ["M"], when: ["Teslim: Cuma", "Due: Friday"], status: { label: ["Ödev", "Homework"], cls: S.due }, extra: "3 min" },
    { id: "s6", badge: "Y", color: "#ef4444", title: "YDS Deneme 3", sub: ["YDS · 80 soru", "YDS · 80 questions"], faces: ["C"], when: ["Yeni", "New"], status: { label: ["Başlanmadı", "Not started"], cls: S.todo }, extra: "180 min" },
  ],
};

const TEACHER: Config = {
  title: ["Öğretmen paneli", "Teacher dashboard"], start: ["Ödev ver", "Assign homework"], startIcon: ClipboardCheck, addIcon: FilePlus2,
  search: ["Öğrenci, ders veya ödev ara…", "Search students, lessons or homework…"], role: ["Öğretmen", "Teacher"], upgrade: ["Takvimi aç", "Open calendar"],
  nav: [
    { icon: LayoutGrid, label: ["Genel bakış", "Overview"], active: true },
    { icon: Users, label: ["Öğrencilerim", "My students"] },
    { icon: CalendarDays, label: ["Ders takvimi", "Lesson calendar"] },
    { icon: PenLine, label: ["Değerlendirme", "Marking"] },
    { icon: Headphones, label: ["Konuşma değerlendirme", "Speaking marking"] },
    { icon: MessageSquare, label: ["Mesajlar", "Messages"] },
    { icon: BarChart3, label: ["Analitik", "Analytics"] },
  ],
  details: [
    { label: ["Değerlendirme kuyruğu", "Marking queue"], n: 14, of: 20, note: ["20 işin 14'ü bitti", "14 of 20 done"] },
    { label: ["Bu haftaki dersler", "Lessons this week"], n: 9, of: 12, note: ["12 dersin 9'u yapıldı", "9 of 12 taught"] },
  ],
  cards: [
    { active: true, kicker: ["Bugünkü öğrenciler", "Today's students"], faces: ["B", "S", "Z", "C"], label: ["Bugünkü dersler", "Today's lessons"], value: ["3 ders · sıradaki 18:30", "3 lessons · next at 18:30"] },
    { kicker: ["Bekleyen", "Waiting"], faces: ["S", "Z"], label: ["Değerlendirme", "Marking"], value: ["4 yazma · 2 konuşma", "4 writing · 2 speaking"] },
    { kicker: ["Okunmamış", "Unread"], faces: ["B", "C", "A"], label: ["Mesajlar", "Messages"], value: ["5 yeni mesaj", "5 new messages"] },
    { kicker: ["Yorum", "Review"], icon: Star, faces: ["S"], quote: ["“Dersler çok verimli geçiyor, teşekkürler!” ★★★★★", "“The lessons are really useful, thank you!” ★★★★★"], label: ["Son öğrenci yorumu", "Latest student review"], value: ["2 gün önce", "2 days ago"] },
  ],
  tableTitle: ["Öğrencilerim", "My students"],
  columns: [["Öğrenci", "Student"], ["Grup", "Group"], ["Son işlem", "Last activity"], ["Durum", "Status"], ["Hedef", "Target"]],
  rows: [
    { id: "t1", badge: "B", color: "#0ea5e9", title: "Burak Şahin", sub: ["IELTS Academic · 7 deneme", "IELTS Academic · 7 mocks"], faces: ["B"], when: ["Bugün · 09:40", "Today · 09:40"], status: { label: ["Yolunda", "On track"], cls: S.done }, extra: "7.0" },
    { id: "t2", badge: "S", color: "#ec4899", title: "Selin Arslan", sub: ["IELTS General · Yazma ödevi bekliyor", "IELTS General · writing to mark"], faces: ["S"], when: ["Dün · 21:15", "Yesterday · 21:15"], status: { label: ["Değerlendirilecek", "To mark"], cls: S.due }, extra: "6.5" },
    { id: "t3", badge: "Z", color: "#8b5cf6", title: "Zeynep Kaya", sub: ["TOEFL iBT · Konuşma kaydı", "TOEFL iBT · speaking recording"], faces: ["Z"], when: ["Dün · 17:02", "Yesterday · 17:02"], status: { label: ["Değerlendirilecek", "To mark"], cls: S.due }, extra: "95" },
    { id: "t4", badge: "C", color: "#f97316", title: "Can Yılmaz", sub: ["YDS · 9 gündür giriş yok", "YDS · no login for 9 days"], faces: ["C"], when: ["9 gün önce", "9 days ago"], status: { label: ["İlgi gerekli", "Needs attention"], cls: S.alert }, extra: "75" },
    { id: "t5", badge: "E", color: "#16a34a", title: "Elif Demir", sub: ["Cambridge B2 First", "Cambridge B2 First"], faces: ["E"], when: ["14 Ara · 19:30", "14 Dec · 19:30"], status: { label: ["Yolunda", "On track"], cls: S.done }, extra: "B2" },
    { id: "t6", badge: "A", color: "#ef4444", title: "Ayşe Öz", sub: ["IELTS Academic · ilk ders Pazartesi", "IELTS Academic · first lesson Monday"], faces: ["A"], when: ["Yeni", "New"], status: { label: ["Yeni öğrenci", "New student"], cls: S.todo }, extra: "6.0" },
  ],
};

export const StudentDrivePrototype = ({ locale, viewerName }: { locale: Locale; viewerName: string }) => <DriveShell locale={locale} viewerName={viewerName} c={STUDENT} />;
export const TeacherDrivePrototype = ({ locale, viewerName }: { locale: Locale; viewerName: string }) => <DriveShell locale={locale} viewerName={viewerName} c={TEACHER} />;
