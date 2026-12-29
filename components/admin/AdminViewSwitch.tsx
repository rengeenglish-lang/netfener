"use client";

import { LayoutGrid, PanelLeft } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { setAdminView, useAdminView } from "@/components/admin/admin-view";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { t } from "@/lib/i18n";

/** Sidebar | Cards switch (Super Admin only). */
export function AdminViewSwitch({ className = "" }: { className?: string }) {
  const locale = useLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const view = useAdminView();
  const option = (value: "sidebar" | "cards", Icon: LucideIcon, label: string) => (
    <button type="button" aria-pressed={view === value} onClick={() => setAdminView(value)} className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-bold transition ${view === value ? "bg-[color:var(--brand)] text-white" : "text-[color:var(--muted)] hover:text-[color:var(--foreground)]"}`}>
      <Icon size={15} aria-hidden="true" /> {label}
    </button>
  );
  return (
    <div role="group" aria-label={L("Panel görünümü", "Panel view")} className={`inline-flex gap-0.5 rounded-full border border-[color:var(--border)] bg-white p-1 ${className}`}>
      {option("sidebar", PanelLeft, L("Kenar çubuğu", "Sidebar"))}
      {option("cards", LayoutGrid, L("Kartlar", "Cards"))}
    </div>
  );
}

