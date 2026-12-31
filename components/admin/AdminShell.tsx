"use client";
import { isExamScreenPath } from "@/lib/exam-screen";
import { useRef, useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import {
  BookOpen,
  CalendarDays,
  Home,
  UserRound,
  ShoppingBag,
  Calculator,
  HelpCircle,
  Menu,
  X,
  Settings,
  Mic2,
  ClipboardCheck,
  ListChecks,
  TrendingUp,
  History,
  Timer,
  Library,
  MessageCircle,
  Heart,
  Target,
  Compass,
  Layers,
  PenLine,
  ChevronDown,
  Plus,
  LayoutDashboard,
  BarChart3,
  Users,
  Inbox,
  FileCheck2,
  Sparkles,
  ClipboardList,
  Package,
  TicketPercent,
  Newspaper,
  Search,
  Quote,
  Scale,
  Bell,
  FileText,
  Award,
  Gift,
  type LucideIcon,
  Hourglass,
  Star,
  Languages,
  Wallet,
  GraduationCap,
ExternalLink, KeyRound, Upload, LayoutGrid } from "lucide-react";
import type { ExamFamily } from "@/lib/generated/prisma/enums";
import { useAdminView } from "@/components/admin/admin-view";
import { AdminViewSwitch } from "@/components/admin/AdminViewSwitch";
import { LogoMark } from "@/components/brand/Logo";
import { StudentSidebar, type StudentSidebarInfo } from "@/components/dashboard/StudentSidebar";
import { t } from "@/lib/i18n";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { SuggestionButton } from "@/components/SuggestionButton";

const defaultStudentInfo = (en: boolean): StudentSidebarInfo => ({
  firstName: null,
  today: en ? { eyebrow: "For today", label: "Start studying", href: "/dashboard/practice" } : { eyebrow: "Bugün için", label: "Çalışmaya başla", href: "/dashboard/practice" },
  steps: [],
});

type Role = "STUDENT" | "TEACHER" | "ADMIN" | "SUPER_ADMIN" | "AP_ADMIN";

export const NOTIFICATIONS_HREF = "/dashboard/notifications";
/** Admin pages grouped by job; `adminOnly` pages are hidden from teachers. */
/** English labels for the staff menu, keyed by group label and by link. */
export const STAFF_EN: Record<string, string> = {
  "AP DENEMELERİ": "AP MOCKS",
  "/admin/ap": "AP mocks", "/admin/ap/kurslar": "My AP courses", "/admin/ap/okul-listesi": "Class from a school list",
  "/ap": "Add AP exams",
  "/admin/ap/ogrenciler": "AP students",
  "/admin/ap/degerlendirme": "AP marking queue",
  "/admin/ap/sonuclar": "AP results",
  "/admin/ap/materyaller": "AP materials",
  "/admin/ap/accommodations": "AP accommodations",
  "/admin/ap/ogretmenler": "AP teachers",
  "/admin/ap/duyuru": "AP notices",
  "/admin/yoneticiler": "Admins", "/admin/kod-hesaplari": "Code accounts",
  "/admin/oneriler": "Suggestion box", "GELEN KUTUSU": "INBOX", "DEĞERLENDİRME": "MARKING",
  GENEL: "GENERAL", "ÖĞRENCİLER": "STUDENTS", "KOÇLUK VE CANLI DERS": "COACHING AND LIVE LESSONS", "İÇERİK": "CONTENT", "SATIŞ": "SALES", PAZARLAMA: "MARKETING", AYARLAR: "SETTINGS",
  "/admin": "Overview", "/admin/analitik": "Analytics", [NOTIFICATIONS_HREF]: "Notifications", "/admin/students": "Students", "/admin/ogretmen-planlari": "Student plans", "/admin/ogretmen-basvurulari": "Teacher applications",
  "/admin/mesajlar": "Student messages", "/admin/seviye-testi": "Free level tests (emails)", "/admin/leads": "Contact form requests", "/admin/yorumlar": "Site reviews (to approve)", "/admin/submissions": "Mock writing/speaking marking", "/admin/ielts-speaking": "IELTS Speaking marking",
  "/admin/kocluk/oneriler": "Coaching feedback", "/admin/group-availability": "Group availability", "/admin/konu-anlatim": "Topic lessons", "/admin/diagnostik/konular": "Placement: topics",
  "/admin/diagnostik/sorular": "Placement: questions", "/admin/diagnostik/degerlendirmeler": "Placement results", "/admin/kaynaklar": "Resources", "/admin/curricula": "250-hour programmes",
  "/admin/orders": "Orders", "/admin/commerce": "Membership sales", "/admin/products": "Products", "/admin/coupons": "Coupons", "/admin/faturalar": "Invoices",
  "/admin/testimonials": "Testimonials (published quotes)", "/admin/settings": "Payment settings", "/admin/legal": "Legal documents",
};

export const STAFF_GROUPS: { label: string; items: { href: string; label: string; icon: LucideIcon; adminOnly?: boolean; ownerOnly?: boolean; external?: boolean }[] }[] = [
  {
    label: "GENEL",
    items: [
      { href: "/admin", label: "Genel bakış", icon: LayoutDashboard },
      { href: "/admin/analitik", label: "Analitik", icon: BarChart3 },
      { href: NOTIFICATIONS_HREF, label: "Bildirimler", icon: Bell },
    ],
  },
  {
    label: "ÖĞRENCİLER",
    items: [
      { href: "/admin/students", label: "Öğrenciler", icon: Users },
      { href: "/admin/ogretmen-planlari", label: "Öğrenci planları", icon: ClipboardList },
      { href: "/admin/ogretmen-basvurulari", label: "Öğretmen başvuruları", icon: UserRound, adminOnly: true },
    ],
  },
  // Everything that arrives from people, in one place, each named by where it comes from.
  {
    label: "GELEN KUTUSU",
    items: [
      { href: "/admin/mesajlar", label: "Öğrenci mesajları", icon: MessageCircle },
      { href: "/admin/leads", label: "İletişim formu talepleri", icon: Inbox },
      { href: "/admin/yorumlar", label: "Site yorumları (onay)", icon: Star, adminOnly: true },
      { href: "/admin/kocluk/oneriler", label: "Koçluk geri bildirimleri", icon: Sparkles, adminOnly: true },
      { href: "/admin/oneriler", label: "Öneri kutusu", icon: MessageCircle, ownerOnly: true },
    ],
  },
  // Every queue of answers waiting for a teacher's mark (AP's own queue stays in the AP group).
  {
    label: "DEĞERLENDİRME",
    items: [
      { href: "/admin/submissions", label: "Deneme yazılı/konuşma değerlendirme", icon: FileCheck2 },
      { href: "/admin/ielts-speaking", label: "IELTS Speaking değerlendirme", icon: Mic2 },
      { href: "/admin/diagnostik/degerlendirmeler", label: "Seviye tespit sonuçları", icon: ClipboardList },
    ],
  },
  {
    label: "AP DENEMELERİ",
    items: [
      { href: "/admin/ap", label: "AP denemeleri", icon: ClipboardCheck },
      { href: "/admin/ap/kurslar", label: "AP kurslarım", icon: GraduationCap },
      { href: "/admin/ap/okul-listesi", label: "Okul listesinden sınıf", icon: Upload, ownerOnly: true },
      { href: "/ap", label: "AP sınavı ekle", icon: Plus },
      { href: "/admin/ap/ogrenciler", label: "AP öğrencileri", icon: Users },
      { href: "/admin/ap/degerlendirme", label: "AP değerlendirme sırası", icon: FileCheck2 },
      { href: "/admin/ap/sonuclar", label: "AP sonuçları", icon: BarChart3 },
      { href: "/admin/ap/materyaller", label: "AP materyalleri", icon: BookOpen },
      { href: "/admin/ap/accommodations", label: "AP düzenlemeleri", icon: Users, adminOnly: true },
      { href: "/admin/ap/ogretmenler", label: "AP öğretmenleri", icon: UserRound, adminOnly: true },
      { href: "/admin/ap/duyuru", label: "AP duyuruları", icon: Bell, adminOnly: true },
    ],
  },
  {
    label: "KOÇLUK VE CANLI DERS",
    items: [
      { href: "/admin/speaking-club", label: "Speaking Club", icon: Mic2, adminOnly: true },
      { href: "/admin/group-availability", label: "Grup uygunluğu", icon: CalendarDays, adminOnly: true },
    ],
  },
  {
    label: "İÇERİK",
    items: [
      { href: "/admin/konu-anlatim", label: "Konu anlatımı", icon: Library },
      { href: "/admin/diagnostik/konular", label: "Seviye tespit: konular", icon: ClipboardCheck },
      { href: "/admin/diagnostik/sorular", label: "Seviye tespit: sorular", icon: ListChecks },
      { href: "/admin/kaynaklar", label: "Kaynaklar", icon: BookOpen },
      { href: "/admin/curricula", label: "250 saatlik programlar", icon: GraduationCap, adminOnly: true },
    ],
  },
  {
    label: "SATIŞ",
    items: [
      { href: "/admin/orders", label: "Siparişler", icon: ShoppingBag, adminOnly: true },
      { href: "/admin/commerce", label: "Üyelik satışları", icon: Wallet, adminOnly: true },
      { href: "/admin/products", label: "Ürünler", icon: Package, adminOnly: true },
      { href: "/admin/coupons", label: "Kuponlar", icon: TicketPercent, adminOnly: true },
      { href: "/admin/faturalar", label: "Faturalar", icon: FileText, adminOnly: true },
    ],
  },
  {
    label: "PAZARLAMA",
    items: [
      { href: "/admin/seviye-testi", label: "Ücretsiz seviye testleri (e-postalar)", icon: Inbox, adminOnly: true },
      { href: "/admin/blog", label: "Blog", icon: Newspaper, adminOnly: true },
      { href: "/admin/seo", label: "SEO Autopilot", icon: Search, ownerOnly: true },
      { href: "/admin/testimonials", label: "Referanslar (katılımcı görüşleri)", icon: Quote, adminOnly: true },
      // HubSpot refuses to load inside another site's frame, so it opens in a new tab.
      { href: "https://app.hubspot.com/", label: "HubSpot", icon: ExternalLink, adminOnly: true, external: true },
    ],
  },
  {
    label: "AYARLAR",
    items: [
      { href: "/admin/settings", label: "Ödeme ayarları", icon: Settings, ownerOnly: true },
      { href: "/admin/legal", label: "Hukuki belgeler", icon: Scale, ownerOnly: true },
      { href: "/admin/yoneticiler", label: "Yöneticiler", icon: Users, ownerOnly: true },
      { href: "/admin/kod-hesaplari", label: "Kodlu hesaplar", icon: KeyRound, ownerOnly: true },
    ],
  },
];

function UnreadBadge({ href, count }: { href: string; count: number }) {
  const locale = useLocale();
  if (href !== NOTIFICATIONS_HREF || count <= 0) return null;
  return (
    <span className="ml-auto rounded-full bg-amber-400 px-1.5 py-0.5 text-[10px] font-extrabold leading-none text-slate-900" aria-label={locale === "en" ? `${count} new notifications` : `${count} yeni bildirim`}>
      {count > 99 ? "99+" : count}
    </span>
  );
}

function SidebarContent({
  role,
  examFamily,
  unreadCount,
  studentInfo,
  onNavigate,
}: {
  role: Role;
  examFamily: ExamFamily | null;
  unreadCount: number;
  studentInfo: StudentSidebarInfo;
  onNavigate?: () => void;
}) {
  const locale = useLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const pathname = usePathname();
  const isAdmin = role === "ADMIN" || role === "SUPER_ADMIN" || role === "AP_ADMIN";
  // AP-only students, and students on AP pages, see the AP track in English.
  const apOnly = Boolean(studentInfo.apOnly) || (role === "STUDENT" && (pathname === "/dashboard/ap" || pathname.startsWith("/dashboard/ap/")));
  // Staff groups start open; a group holding the current page cannot be collapsed.
  const [closedGroups, setClosedGroups] = useState<Set<string>>(() => new Set());
  const toggleGroup = (label: string) =>
    setClosedGroups((prev) => {
      const next = new Set(prev);
      if (next.has(label)) next.delete(label);
      else next.add(label);
      return next;
    });
  const active = (href: string) =>
    !href.includes("#") &&
    (pathname === href ||
      (href !== "/dashboard" &&
        href !== "/admin" &&
        pathname.startsWith(href + "/")));
  return (
    <>
      <Link
        href={role === "AP_ADMIN" ? "/admin/ap" : isAdmin || role === "TEACHER" ? "/admin" : apOnly ? "/dashboard/ap" : "/dashboard"}
        onClick={onNavigate}
        className="mb-7 flex items-center gap-3 px-3 py-2 text-white"
      >
        {/* The site header already carries the Netfener logo; the sidebar names the panel you are in. */}
        <span className="flex items-center gap-2 text-sm font-black uppercase tracking-[.14em] text-white"><LogoMark size={26} tone="dark" />{role === "SUPER_ADMIN" ? L("Süper yönetici paneli", "Super admin panel") : role === "AP_ADMIN" ? L("AP yönetim paneli", "AP admin panel") : isAdmin ? L("Yönetim paneli", "Admin panel") : role === "TEACHER" ? L("Öğretmen paneli", "Teacher panel") : apOnly ? L("AP çalışması", "AP practice") : L("Öğrenme alanınız", "Your study space")}</span>
      </Link>
      {/* Up top and in bright yellow so everyone sees it, not tucked away above Sign out. */}
      <SuggestionButton className="mb-6 flex w-full items-center gap-2.5 rounded-xl bg-amber-300 px-3 py-2.5 text-left text-sm font-black text-[#1f2937] shadow-[0_8px_20px_rgba(0,0,0,.18)] transition hover:-translate-y-0.5 hover:bg-amber-200 focus-ring" />
      {isAdmin ? null : role === "TEACHER" ? (
        // A teacher's own study area is folded away so the teaching tools come first.
        <details className="mb-2 rounded-xl border border-white/15 px-2 py-1.5" open={pathname.startsWith("/dashboard") && pathname !== "/dashboard/notifications"}>
          <summary className="cursor-pointer px-1 py-1 text-[11px] font-bold uppercase tracking-widest text-white/75">{L("Kendi çalışmam", "My own study")}</summary>
          <div className="mt-2"><StudentSidebar examFamily={examFamily} unreadCount={unreadCount} info={studentInfo} onNavigate={onNavigate} /></div>
        </details>
      ) : <StudentSidebar examFamily={examFamily} unreadCount={unreadCount} info={studentInfo} onNavigate={onNavigate} />}
      <nav aria-label={L("Yönetim menüsü", "Admin menu")} className={isAdmin ? "space-y-4" : "mt-4 space-y-3"}>
        {role !== "STUDENT"
          ? STAFF_GROUPS.map((group) => {
              // Level 3 admins see the AP section only; owner tools are for the Super Admin.
              if (role === "AP_ADMIN" && group.label !== "AP DENEMELERİ") return null;
              const items = group.items.filter((item) =>
                item.ownerOnly ? role === "SUPER_ADMIN" : role === "ADMIN" || role === "SUPER_ADMIN" || role === "AP_ADMIN" || !item.adminOnly,
              );
              if (!items.length) return null;
              const hasActive = items.some((item) => active(item.href));
              const open = hasActive || !closedGroups.has(group.label);
              return (
                <div key={group.label}>
                  <button
                    type="button"
                    onClick={() => toggleGroup(group.label)}
                    aria-expanded={open}
                    className="mb-1 flex w-full items-center justify-between rounded-md px-3 py-1 text-[10px] font-bold tracking-widest text-blue-200/80 transition hover:text-white"
                  >
                    {locale === "en" ? STAFF_EN[group.label] ?? group.label : group.label}
                    <ChevronDown size={14} aria-hidden="true" className={`transition-transform ${open ? "" : "-rotate-90"}`} />
                  </button>
                  {open ? (
                    <div className="space-y-0.5">
                      {items.map(({ href, label, icon: Icon, external }) =>
                        external ? (
                          <a key={href} href={href} target="_blank" rel="noopener noreferrer" onClick={onNavigate} className="dashboard-nav-item">
                            <Icon size={17} aria-hidden="true" />
                            {label}
                            <span className="sr-only">{L(" (yeni sekmede açılır)", " (opens in a new tab)")}</span>
                          </a>
                        ) : (
                        <Link
                          key={href}
                          href={href}
                          onClick={onNavigate}
                          aria-current={active(href) ? "page" : undefined}
                          className={"dashboard-nav-item " + (active(href) ? "dashboard-nav-item-active" : "")}
                        >
                          <Icon size={17} aria-hidden="true" />
                          {locale === "en" ? STAFF_EN[href] ?? label : label}
                          <UnreadBadge href={href} count={unreadCount} />
                        </Link>
                        ),
                      )}
                    </div>
                  ) : null}
                </div>
              );
            })
          : null}
      </nav>
      {/* Signing out is in the site header (and its phone menu), so the sidebar has no second button. */}
      <div className="mt-auto" />
    </>
  );
}
export function DashboardShell({
  role,
  examFamily = null,
  unreadCount = 0,
  studentInfo: studentInfoProp,
  children,
}: {
  role: Role;
  examFamily?: ExamFamily | null;
  unreadCount?: number;
  studentInfo?: StudentSidebarInfo;
  children: React.ReactNode;
}) {
  const locale = useLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const studentInfo = studentInfoProp ?? defaultStudentInfo(locale === "en");
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const close = () => dialog.current?.close();
  const isAdmin = role === "ADMIN" || role === "SUPER_ADMIN" || role === "AP_ADMIN";
  const menuLabel = isAdmin ? L("Yönetim menüsü", "Admin menu") : L("Öğrenci menüsü", "Student menu");
  const pathname = usePathname();
  // The Super Admin can swap the admin sidebar for the cards view (remembered per browser).
  const view = useAdminView();
  const owner = role === "SUPER_ADMIN" && (pathname === "/admin" || pathname.startsWith("/admin/"));
  const cards = owner && view === "cards";
  // Exam screens are full screen: the runner renders on its own, without the sidebar or menu.
  if (isExamScreenPath(pathname)) return <>{children}</>;
  return (
    <div className={"dashboard-frame " + (cards ? "" : "lg:grid-cols-[260px_minmax(0,1fr)]")}>
      <aside className={"dashboard-sidebar hidden p-4 " + (cards ? "" : "lg:flex ") + (isAdmin ? "" : "dashboard-sidebar--glass")}>
        <SidebarContent role={role} examFamily={examFamily} unreadCount={unreadCount} studentInfo={studentInfo} />
      </aside>
      <dialog
        ref={dialog}
        id="learning-menu"
        aria-label={menuLabel}
        onClose={() => setOpen(false)}
        onClick={(e) => {
          if (e.target === e.currentTarget) close();
        }}
        className="fixed inset-y-0 left-0 m-0 h-dvh max-h-none w-[min(320px,90vw)] max-w-none border-0 bg-[color:var(--brand)] p-0 text-white backdrop:bg-black/40 lg:hidden"
      >
        <div className={"dashboard-sidebar relative h-full w-full p-4 " + (isAdmin ? "" : "dashboard-sidebar--glass")}>
          <button
            onClick={close}
            aria-label={L("Menüyü kapat", "Close menu")}
            className="mb-3 ml-auto rounded-lg p-2 text-white focus-ring"
          >
            <X size={22} />
          </button>
          <SidebarContent role={role} examFamily={examFamily} unreadCount={unreadCount} studentInfo={studentInfo} onNavigate={close} />
        </div>
      </dialog>
      <div className="flex min-w-0 flex-col">
        <div className="no-print flex h-14 items-center gap-3 border-b border-[color:var(--border)] bg-white px-4 lg:hidden">
          <button
            type="button"
            aria-label={locale === "en" ? `Open ${menuLabel.toLowerCase()}` : `${menuLabel}nü aç`}
            aria-expanded={open}
            aria-controls="learning-menu"
            onClick={() => {
              dialog.current?.showModal();
              setOpen(true);
            }}
            className="ghost-button"
          >
            <Menu size={21} />
          </button>
          <span className="text-sm font-bold">{isAdmin ? L("Yönetim Paneli", "Admin Panel") : L("Çalışma alanım", "My study space")}</span>
          <SuggestionButton compact className="ml-auto flex items-center gap-1.5 rounded-full bg-amber-300 px-3 py-1.5 text-xs font-black text-[#1f2937] focus-ring" />
        </div>
        <main className="dashboard-main">
          {owner ? (
            <div className="no-print mb-4 flex flex-wrap items-center justify-between gap-3">
              {cards && pathname !== "/admin" ? <Link href="/admin" className="inline-flex items-center gap-1.5 text-sm font-bold text-[color:var(--brand)] hover:underline"><LayoutGrid size={15} aria-hidden="true" /> {L("← Kartlar", "← Cards")}</Link> : <span />}
              <AdminViewSwitch />
            </div>
          ) : null}
          {children}
        </main>
      </div>
    </div>
  );
}
