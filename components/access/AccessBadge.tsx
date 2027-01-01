import { Check, Eye, Gift, Lock } from "lucide-react";

export type AccessKind = "free" | "preview" | "owned" | "locked";

/**
 * The label every addable item carries: Ücretsiz (free for everyone), Önizleme (paid, the first
 * items open), Planında / Sende (the learner has it), Kilitli (paid, not open).
 */
export function AccessBadge({ kind, locale, label }: { kind: AccessKind; locale: "tr" | "en"; label?: string }) {
  const en = locale === "en";
  const styles: Record<AccessKind, string> = {
    free: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300",
    preview: "bg-amber-100 text-amber-900 dark:bg-amber-950/50 dark:text-amber-300",
    owned: "bg-[color:var(--accent-soft)] text-[color:var(--accent-strong)]",
    locked: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
  };
  const text: Record<AccessKind, string> = {
    free: en ? "Free" : "Ücretsiz",
    preview: en ? "Free preview" : "Ücretsiz önizleme",
    owned: en ? "In your plan" : "Planında",
    locked: en ? "Locked" : "Kilitli",
  };
  const Icon = kind === "free" ? Gift : kind === "preview" ? Eye : kind === "owned" ? Check : Lock;
  return (
    <span className={`inline-flex w-fit items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-black uppercase tracking-wide ${styles[kind]}`}>
      <Icon size={12} aria-hidden="true" /> {label ?? text[kind]}
    </span>
  );
}
