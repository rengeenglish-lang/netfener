"use client";
import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, BookOpen, Check, ChevronRight, ClipboardCheck, Gamepad2, Lock, Home, HelpCircle, Languages, Layers, LineChart, Mic, MonitorPlay, Plus, Sparkles, X } from "lucide-react";
import { DEFAULT_TOOLS, findTool, type AddableTool, type ToolKey } from "@/lib/addable-tools";
import { AP_CATALOG, AP_HOME } from "@/lib/ap";
import { MAIN_SECTION_IDS, NOTIFICATIONS_HREF, studentHelp, studentHome, studentSections, type StudentSection } from "@/lib/student-nav";
import type { ExamFamily } from "@/lib/generated/prisma/enums";
import { t } from "@/lib/i18n";
import { useLocale } from "@/components/i18n/LocaleProvider";

export type StudentSidebarInfo = {
  firstName: string | null;
  /** The one thing to do next: where it leads and how it reads on the card. */
  today: { eyebrow: string; label: string; href: string };
  /** First-visit steps; the guide hides itself once all are done or the student dismisses it. */
  steps: { label: string; href: string; done: boolean }[];
  /** Added AP subjects but no Netfener plan yet: the menu shows AP only. */
  apOnly?: boolean;
  /** Has added AP exams: the AP items are listed in the menu. */
  hasAp?: boolean;
  /** The free tools shown in the menu (the ones they added, or the default pair). */
  tools?: ToolKey[];
  /** Books the learner added or bought: each opens on its own from "Kitaplarım". */
  books?: { slug: string; title: string; cover: string; canRead: boolean }[];
};

const TOOL_ICONS: Record<AddableTool["icon"], typeof Home> = { practice: Mic, cards: Layers, games: Gamepad2, dictionary: Languages };

const GUIDE_KEY = "netfener-first-visit-guide-dismissed";

function Guide({ steps }: { steps: StudentSidebarInfo["steps"] }) {
  const locale = useLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  // Server render and first paint assume "dismissed" so the guide never flashes for students who closed it.
  const dismissed = useSyncExternalStore(
    () => () => {},
    () => {
      try {
        return localStorage.getItem(GUIDE_KEY) === "1";
      } catch {
        return false;
      }
    },
    () => true,
  );
  const [closedNow, setHidden] = useState(false);
  const hidden = dismissed || closedNow;
  const next = steps.findIndex((s) => !s.done);
  if (hidden || next === -1) return null;
  return (
    <section aria-label={L("İlk adımlar", "First steps")} className="glass-card mt-4 p-3.5">
      <div className="flex items-start justify-between gap-2">
        <h2 className="text-sm font-extrabold text-white">{L("İlk kez mi buradasın?", "First time here?")}</h2>
        <button
          type="button"
          aria-label={L("Bu kutuyu kapat", "Close this box")}
          onClick={() => {
            setHidden(true);
            try {
              localStorage.setItem(GUIDE_KEY, "1");
            } catch {}
          }}
          className="-m-1 rounded-md p-1 text-white/70 hover:text-white focus-ring"
        >
          <X size={14} aria-hidden="true" />
        </button>
      </div>
      <p className="mt-1 text-xs leading-5 text-white/70">{L("Üç adımda başla; sıradaki adım yukarıdaki “Bugün için” kutusunda. Bitirince bu kutu kaybolur.", "Start in three steps; the next one is in the “For today” box above. This box disappears when you finish.")}</p>
      <ol className="mt-2.5">
        {steps.map((s, i) => (
          <li key={s.label} className="flex items-center gap-2.5 border-t border-white/10 py-2 text-[13px] text-white/90">
            <span className={`grid size-5 shrink-0 place-items-center rounded-full border text-[11px] font-bold ${s.done ? "border-emerald-400 bg-emerald-400 text-slate-900" : "border-white/40"}`}>
              {s.done ? <Check size={12} aria-hidden="true" /> : i + 1}
            </span>
            <span className={s.done ? "text-white/60 line-through" : ""}>{s.label}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function StudentSidebar({
  examFamily,
  unreadCount,
  info,
  onNavigate,
}: {
  examFamily: ExamFamily | null;
  unreadCount: number;
  info: StudentSidebarInfo;
  onNavigate?: () => void;
}) {
  const locale = useLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const pathname = usePathname();
  const sections = studentSections(examFamily, locale);
  const STUDENT_HOME = studentHome(locale);
  const STUDENT_HELP = studentHelp(locale);
  const main = MAIN_SECTION_IDS.map((id) => sections.find((s) => s.id === id)!);
  const secondary = sections.filter((s) => !MAIN_SECTION_IDS.includes(s.id));
  const inSection = (s: StudentSection) =>
    pathname === s.href || pathname.startsWith(s.href + "/") || s.items.some((i) => pathname === i.href || pathname.startsWith(i.href + "/"));
  const homeActive = pathname === STUDENT_HOME.href;
  // AP-only students, and every student on an AP page, see the AP menu and nothing else.
  if (info.apOnly || pathname === AP_HOME || pathname.startsWith(`${AP_HOME}/`)) return <ApOnlyMenu pathname={pathname} firstName={info.firstName} unreadCount={unreadCount} onNavigate={onNavigate} hasPlan={!info.apOnly} />;
  const HomeIcon = STUDENT_HOME.icon;
  return (
    <>
      <Link href={info.today.href} onClick={onNavigate} className="glass-today mb-3 block">
        <span className="block text-[11px] font-semibold text-white/75">{info.today.eyebrow}</span>
        <span className="flex items-center justify-between gap-2 text-[15px] font-extrabold text-white">
          {info.today.label}
          <ChevronRight size={16} aria-hidden="true" />
        </span>
      </Link>
      <nav aria-label={L("Öğrenci menüsü", "Student menu")} className="space-y-1">
        <Link href={STUDENT_HOME.href} onClick={onNavigate} aria-current={homeActive ? "page" : undefined} className={"glass-item " + (homeActive ? "glass-item-active" : "")}>
          <HomeIcon size={20} aria-hidden="true" />
          <span>
            <span className="block text-sm font-bold">{STUDENT_HOME.label}</span>
            <span className="glass-desc">{STUDENT_HOME.desc}</span>
          </span>
        </Link>
        {main.map((s) => {
          const on = inSection(s);
          const Icon = s.icon;
          return (
            <Link key={s.id} href={s.href} onClick={onNavigate} aria-current={on ? "page" : undefined} className={"glass-item " + (on ? "glass-item-active" : "")}>
              <Icon size={20} aria-hidden="true" />
              <span>
                <span className="block text-sm font-bold">{s.label}</span>
                <span className="glass-desc">{s.desc}</span>
              </span>
            </Link>
          );
        })}
        {(info.tools ?? DEFAULT_TOOLS).map((key) => {
          const tool = findTool(key);
          if (!tool) return null;
          const Icon = TOOL_ICONS[tool.icon];
          const on = pathname === tool.href || pathname.startsWith(tool.href + "/");
          return (
            <Link key={key} href={tool.href} onClick={onNavigate} aria-current={on ? "page" : undefined} className={"glass-item " + (on ? "glass-item-active" : "")}>
              <Icon size={20} aria-hidden="true" />
              <span>
                <span className="block text-sm font-bold">{L(tool.name, tool.nameEn)}</span>
                <span className="glass-desc">{L("Ücretsiz", "Free")}</span>
              </span>
            </Link>
          );
        })}
        <Link href="/exams#araclar" onClick={onNavigate} className="glass-item glass-item-small">
          <Plus size={18} aria-hidden="true" />
          <span className="text-[13px] font-semibold">{L("Araç veya sınav ekle", "Add a tool or exam")}</span>
        </Link>
      </nav>
      <BooksMenu books={info.books ?? []} onNavigate={onNavigate} />
      <ApMenu pathname={pathname} hasAp={Boolean(info.hasAp)} onNavigate={onNavigate} />
      <div className="my-3 border-t border-white/15" />
      <div className="space-y-0.5">
        {secondary.map((s) => {
          const on = inSection(s);
          const Icon = s.icon;
          const unreadHere = s.items.some((i) => i.href === NOTIFICATIONS_HREF) && unreadCount > 0;
          return (
            <Link key={s.id} href={s.href} onClick={onNavigate} aria-current={on ? "page" : undefined} className={"glass-item glass-item-small " + (on ? "glass-item-active" : "")}>
              <Icon size={18} aria-hidden="true" />
              <span className="text-[13px] font-semibold">{s.label}</span>
              {unreadHere ? (
                <span className="ml-auto rounded-full bg-amber-400 px-1.5 py-0.5 text-[10px] font-extrabold leading-none text-slate-900" aria-label={locale === "en" ? `${unreadCount} new notifications` : `${unreadCount} yeni bildirim`}>
                  {unreadCount > 99 ? "99+" : unreadCount}
                </span>
              ) : null}
            </Link>
          );
        })}
        <Link href={STUDENT_HELP.href} onClick={onNavigate} className="glass-item glass-item-small">
          <HelpCircle size={18} aria-hidden="true" />
          <span className="text-[13px] font-semibold">{STUDENT_HELP.label}</span>
        </Link>
      </div>
      <Guide steps={info.steps} />
    </>
  );
}

/** The whole menu for a student on the AP track only (no Netfener plan chosen): AP and nothing else. */
function ApOnlyMenu({ pathname, firstName, unreadCount, onNavigate, hasPlan }: { pathname: string; firstName: string | null; unreadCount: number; onNavigate?: () => void; hasPlan: boolean }) {
  const locale = useLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const items = [
    { href: AP_HOME, label: L("AP denemelerim", "My AP mocks"), icon: ClipboardCheck },
    { href: `${AP_HOME}#ap-report`, label: L("AP raporum", "My AP report"), icon: LineChart },
    { href: "/ap/preview", label: L("AP sınav aracı önizlemesi", "AP exam tool preview"), icon: MonitorPlay },
    { href: AP_CATALOG, label: L("AP sınavı ekle", "Add AP exams"), icon: Plus },
    { href: NOTIFICATIONS_HREF, label: L("Bildirimler", "Notifications"), icon: Bell },
    hasPlan ? { href: "/dashboard", label: L("Netfener’e dön", "Back to Netfener"), icon: Home } : { href: "/planlar?sec=1", label: L("Bir Netfener planı seç", "Choose a Netfener plan"), icon: Sparkles },
  ];
  return (
    <>
      <p className="mb-2.5 px-1 text-[13px] text-white/70">
        {L("Merhaba", "Hello")}{firstName ? <> <b className="font-bold text-white">{firstName}</b></> : null}
      </p>
      <nav aria-label={L("AP menüsü", "AP menu")} className="space-y-1">
        {items.map(({ href, label, icon: Icon }) => {
          const on = pathname === href || (href === AP_HOME && pathname.startsWith(`${AP_HOME}/`));
          return (
            <Link key={href} href={href} onClick={onNavigate} aria-current={on ? "page" : undefined} className={"glass-item " + (on ? "glass-item-active" : "")}>
              <Icon size={20} aria-hidden="true" />
              <span className="text-sm font-bold">{label}</span>
              {href === NOTIFICATIONS_HREF && unreadCount > 0 ? (
                <span className="ml-auto rounded-full bg-amber-400 px-1.5 py-0.5 text-[10px] font-extrabold leading-none text-slate-900" aria-label={L(`${unreadCount} yeni bildirim`, `${unreadCount} new notifications`)}>{unreadCount > 99 ? "99+" : unreadCount}</span>
              ) : null}
            </Link>
          );
        })}
      </nav>
    </>
  );
}

/** AP items in the student menu: the AP dashboard, the report, the exam tool preview, adding exams. */
function ApMenu({ pathname, hasAp, onNavigate }: { pathname: string; hasAp: boolean; onNavigate?: () => void }) {
  const locale = useLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  // Students who have not added AP exams don't see an AP section; AP is listed with the other exams.
  if (!hasAp) return null;
  const items = hasAp
    ? [
        { href: AP_HOME, label: L("AP denemelerim", "My AP mocks"), icon: ClipboardCheck },
        { href: `${AP_HOME}#ap-report`, label: L("AP raporum", "My AP report"), icon: LineChart },
        { href: "/ap/preview", label: L("AP sınav aracı önizlemesi", "AP exam tool preview"), icon: MonitorPlay },
        { href: AP_CATALOG, label: L("AP sınavı ekle", "Add AP exams"), icon: Plus },
      ]
    : [{ href: AP_CATALOG, label: L("College Board AP sınavları", "College Board AP Exams"), icon: Plus }];
  return (
    <div className="mt-3">
      <p className="mb-1 px-3 text-[10px] font-bold tracking-widest text-white/60">{L("AP SINAVLARI", "AP EXAMS")}</p>
      <div className="space-y-0.5">
        {items.map(({ href, label, icon: Icon }) => {
          const on = href === AP_HOME ? pathname === AP_HOME || pathname.startsWith(`${AP_HOME}/`) : pathname === href;
          return (
            <Link key={href} href={href} onClick={onNavigate} aria-current={on ? "page" : undefined} className={"glass-item glass-item-small " + (on ? "glass-item-active" : "")}>
              <Icon size={18} aria-hidden="true" />
              <span className="text-[13px] font-semibold">{label}</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

/**
 * Kitaplarım: every added book on its own line, opening in the reader (or its preview until it is
 * bought). With no books yet it is a single "Yardımcı Kitaplar" link to the book platform.
 */
function BooksMenu({ books, onNavigate }: { books: NonNullable<StudentSidebarInfo["books"]>; onNavigate?: () => void }) {
  const locale = useLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  if (!books.length) {
    return (
      <Link href="/kaynaklar/e-kitaplar" onClick={onNavigate} className="glass-item mt-1">
        <BookOpen size={20} aria-hidden="true" />
        <span>
          <span className="block text-sm font-bold">{L("Yardımcı Kitaplar", "Helpful Books")}</span>
          <span className="glass-desc">{L("Tek tek ya da set halinde", "One by one or as a set")}</span>
        </span>
      </Link>
    );
  }
  return (
    <div className="mt-3">
      <p className="mb-1 px-3 text-[10px] font-bold tracking-widest text-white/60">{L("KİTAPLARIM", "MY BOOKS")}</p>
      <ul className="space-y-0.5">
        {books.map((b) => (
          <li key={b.slug}>
            <a
              href={b.canRead ? `/kaynaklar/e-kitaplar/oku/${b.slug}` : `/kaynaklar/e-kitaplar/onizleme/${b.slug}`}
              target={b.canRead ? "_blank" : undefined}
              rel={b.canRead ? "noopener noreferrer" : undefined}
              onClick={onNavigate}
              className="glass-item glass-item-small"
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- tiny static cover */}
              <img src={b.cover} alt="" width={22} height={31} className="h-[31px] w-[22px] shrink-0 rounded-[3px] object-cover shadow" />
              <span className="min-w-0 flex-1 truncate text-[13px] font-semibold">{b.title}</span>
              {b.canRead ? null : <Lock size={13} aria-label={L("Kilitli", "Locked")} className="shrink-0 opacity-70" />}
            </a>
          </li>
        ))}
        <li>
          <Link href="/kaynaklar/e-kitaplar" onClick={onNavigate} className="glass-item glass-item-small">
            <Plus size={16} aria-hidden="true" />
            <span className="text-[13px] font-semibold">{L("Yardımcı Kitaplar", "Helpful Books")}</span>
          </Link>
        </li>
      </ul>
    </div>
  );
}
