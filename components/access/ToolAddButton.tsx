"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { ArrowRight, Check, Plus, X } from "lucide-react";
import { setToolAddedAction } from "@/app/actions/added-tools";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { t } from "@/lib/i18n";

/** "Ekle" on a free tool card: puts the tool in the learner's menu; once added, opens it. */
export function ToolAddButton({ tool, name, href, colour, added: initial, compact = false }: { tool: string; name: string; href: string; colour: string; added: boolean; /** A small outlined pill, for one-line tool rows. */ compact?: boolean }) {
  const locale = useLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const router = useRouter();
  const [added, setAdded] = useState(initial);
  const [pending, start] = useTransition();
  const toggle = (next: boolean) =>
    start(async () => {
      const r = await setToolAddedAction(tool, next);
      if (r.status === "signIn") router.push(`/register?next=${encodeURIComponent("/exams#araclar")}`);
      else if (r.status === "ok") {
        setAdded(next);
        router.refresh();
      }
    });
  if (compact) {
    return (
      <button type="button" disabled={pending} onClick={() => toggle(!added)} aria-pressed={added} aria-label={added ? L(`${name}: menümden çıkar`, `${name}: remove from my menu`) : L(`${name}: menüme ekle`, `${name}: add to my menu`)} className={`inline-flex shrink-0 items-center gap-1 rounded-full border-2 px-3 py-1.5 text-xs font-black transition disabled:opacity-60 ${added ? "border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300" : "border-[color:var(--border)] hover:border-[color:var(--accent)]"}`}>
        {added ? <Check size={13} aria-hidden="true" /> : <Plus size={13} aria-hidden="true" />} {added ? L("Eklendi", "Added") : L("Ekle", "Add")}
      </button>
    );
  }
  if (added) {
    return (
      <span className="inline-flex items-center gap-2">
        <Link href={href} className="inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-sm font-black text-white" style={{ background: colour }}>
          <Check size={16} aria-hidden="true" /> {L("Eklendi · Aç", "Added · Open")} <ArrowRight size={16} aria-hidden="true" />
        </Link>
        <button type="button" disabled={pending} onClick={() => toggle(false)} aria-label={L(`${name}: menümden çıkar`, `${name}: remove from my menu`)} className="grid size-9 place-items-center rounded-full border border-[color:var(--border)] text-[color:var(--muted)] hover:text-[color:var(--foreground)]">
          <X size={15} aria-hidden="true" />
        </button>
      </span>
    );
  }
  return (
    <button type="button" disabled={pending} onClick={() => toggle(true)} aria-label={L(`${name}: menüme ekle`, `${name}: add to my menu`)} className="inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-sm font-black text-white transition hover:brightness-95 disabled:opacity-60" style={{ background: colour }}>
      <Plus size={16} aria-hidden="true" /> {pending ? L("Ekleniyor…", "Adding…") : L("Ekle", "Add")}
    </button>
  );
}
