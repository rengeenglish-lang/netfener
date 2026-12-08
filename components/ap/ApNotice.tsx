import { AP_PRACTICE_LABEL } from "@/lib/ap";

/** Shown on every AP page: these are Netfener's own practice mocks, not official exams. */
export function ApPracticeNotice({ className = "" }: { className?: string }) {
  return <p className={`text-xs font-semibold text-[color:var(--muted)] ${className}`}>{AP_PRACTICE_LABEL}</p>;
}

export function FlashMessage({ ok, error }: { ok?: string; error?: string }) {
  if (!ok && !error) return null;
  return (
    <p role={error ? "alert" : "status"} className={`rounded-xl border px-4 py-3 text-sm font-semibold ${error ? "border-red-200 bg-red-50 text-red-800" : "border-emerald-200 bg-emerald-50 text-emerald-800"}`}>
      {error ?? ok}
    </p>
  );
}

/** Shown wherever the College Board name is used. */
export function ApTrademarkNotice({ className = "" }: { className?: string }) {
  return <p className={`text-xs text-[color:var(--muted)] ${className}`}>AP® and College Board® are registered trademarks of the College Board, which is not affiliated with, and does not endorse, Netfener.</p>;
}
