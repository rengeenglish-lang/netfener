"use client";

import Link from "next/link";
import { useState } from "react";
import { BookOpen, ClipboardCheck, Inbox, LayoutDashboard, LayoutGrid, Megaphone, PenLine, Search, Settings, ShoppingBag, Users, Mic2 } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { STAFF_EN, STAFF_GROUPS } from "@/components/admin/AdminShell";
import { useAdminView } from "@/components/admin/admin-view";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { t } from "@/lib/i18n";

/** Each sidebar section's colour and icon in the cards view. */
const LOOK: Record<string, { color: string; icon: LucideIcon; tr: string }> = {
  "GENEL": { color: "#0f7a3d", icon: LayoutDashboard, tr: "Genel" },
  "ÖĞRENCİLER": { color: "#2563eb", icon: Users, tr: "Öğrenciler" },
  "GELEN KUTUSU": { color: "#7c3aed", icon: Inbox, tr: "Gelen kutusu" },
  "DEĞERLENDİRME": { color: "#ea580c", icon: PenLine, tr: "Değerlendirme" },
  "AP DENEMELERİ": { color: "#0891b2", icon: ClipboardCheck, tr: "AP denemeleri" },
  "KOÇLUK VE CANLI DERS": { color: "#db2777", icon: Mic2, tr: "Koçluk ve canlı ders" },
  "İÇERİK": { color: "#65a30d", icon: BookOpen, tr: "İçerik" },
  "SATIŞ": { color: "#ca8a04", icon: ShoppingBag, tr: "Satış" },
  "PAZARLAMA": { color: "#e11d48", icon: Megaphone, tr: "Pazarlama" },
  "AYARLAR": { color: "#475569", icon: Settings, tr: "Ayarlar" },
};

const titleCase = (s: string) => s.charAt(0) + s.slice(1).toLowerCase();

/**
 * The Super Admin's cards view of the admin menu: each sidebar section is a card, its links are
 * smaller cards, with a count where something is waiting. Shown on the overview in cards view only.
 */
export function AdminCards({ counts }: { counts: Record<string, number> }) {
  const locale = useLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const view = useAdminView();
  const [query, setQuery] = useState("");
  if (view !== "cards") return null;
  const lc = locale === "tr" ? "tr" : "en";
  const q = query.trim().toLocaleLowerCase(lc);
  const groups = STAFF_GROUPS.map((group) => {
    const look = LOOK[group.label] ?? { color: "#475569", icon: LayoutGrid, tr: titleCase(group.label) };
    const name = locale === "en" ? titleCase(STAFF_EN[group.label] ?? group.label) : look.tr;
    const items = group.items
      .map((item) => ({ ...item, text: locale === "en" ? STAFF_EN[item.href] ?? item.label : item.label, count: counts[item.href] ?? 0 }))
      .filter((item) => !q || `${item.text} ${name}`.toLocaleLowerCase(lc).includes(q));
    return { key: group.label, name, look, items, waiting: items.reduce((n, i) => n + i.count, 0) };
  }).filter((g) => g.items.length);

  return (
    <section aria-label={L("Yönetim menüsü", "Admin menu")} className="mt-8">
      <label className="flex max-w-xl items-center gap-2 rounded-2xl border border-[color:var(--border)] bg-white px-4 py-3 text-[color:var(--muted)]">
        <Search size={17} aria-hidden="true" />
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={L("Bağlantı ara… (ör. kupon, AP sonuçları)", "Search links… (e.g. coupons, AP results)")} className="w-full bg-transparent text-[color:var(--foreground)] outline-none placeholder:text-[color:var(--muted)]" />
      </label>
      {groups.length === 0 ? <p className="mt-8 text-sm text-[color:var(--muted)]">{L("Eşleşen bağlantı yok.", "No links match.")}</p> : null}
      <div className="mt-6 gap-5 [column-width:340px]">
        {groups.map(({ key, name, look, items, waiting }) => (
          <div key={key} className="mb-5 break-inside-avoid rounded-[20px] border border-[color:var(--border)] border-t-4 bg-white p-4 shadow-[0_8px_22px_-14px_rgba(15,60,40,.35)]" style={{ borderTopColor: look.color }}>
            <div className="flex items-center gap-3">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl text-white" style={{ background: look.color }}><look.icon size={21} aria-hidden="true" /></span>
              <div>
                <h2 className="text-lg font-extrabold leading-tight">{name}</h2>
                <p className="text-xs text-[color:var(--muted)]">{items.length} {L("bağlantı", items.length === 1 ? "link" : "links")}{waiting ? <> · <b className="text-amber-700">{waiting} {L("bekleyen", "waiting")}</b></> : null}</p>
              </div>
            </div>
            <div className="mt-3 grid grid-cols-1 gap-2 min-[380px]:grid-cols-2">
              {items.map(({ href, text, icon: Icon, external, count }) => {
                const body = (
                  <>
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg" style={{ color: look.color, background: `${look.color}14` }}><Icon size={16} aria-hidden="true" /></span>
                    <span className="flex-1 leading-tight">{text}{external ? " ↗" : ""}</span>
                    {count ? <span className="rounded-full bg-amber-400 px-1.5 py-0.5 text-[11px] font-extrabold text-slate-900">{count > 99 ? "99+" : count}</span> : null}
                  </>
                );
                const cls = "flex min-h-12 items-center gap-2 rounded-xl border border-[color:var(--border)] bg-[#fbfdfc] px-2.5 py-2 text-[13px] font-semibold text-[color:var(--foreground)] transition hover:-translate-y-0.5 hover:shadow-sm";
                return external
                  ? <a key={href} href={href} target="_blank" rel="noopener noreferrer" className={cls} style={{ borderColor: undefined }}>{body}<span className="sr-only">{L(" (yeni sekmede açılır)", " (opens in a new tab)")}</span></a>
                  : <Link key={href} href={href} className={cls}>{body}</Link>;
              })}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

