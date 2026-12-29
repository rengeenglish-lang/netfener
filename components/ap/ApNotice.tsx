import { AP_PRACTICE_LABEL } from "@/lib/ap";
import { localizeMessage } from "@/lib/i18n-server";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

/** Shown on every AP page: these are Netfener's own practice mocks, not official exams. */
export async function ApPracticeNotice({ className = "" }: { className?: string }) {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  return <p className={`text-xs font-semibold text-[color:var(--muted)] ${className}`}>{L("Netfener deneme materyali. Bu resmi bir sınav değildir; sınavın sahibiyle bağlantılı değildir ve onun tarafından onaylanmamıştır.", AP_PRACTICE_LABEL)}</p>;
}

export async function FlashMessage({ ok: okText, error: errorText }: { ok?: string; error?: string }) {
  if (!okText && !errorText) return null;
  const [ok, error] = await Promise.all([localizeMessage(okText), localizeMessage(errorText)]);
  return (
    <p role={error ? "alert" : "status"} className={`rounded-xl border px-4 py-3 text-sm font-semibold ${error ? "border-red-200 bg-red-50 text-red-800" : "border-emerald-200 bg-emerald-50 text-emerald-800"}`}>
      {error ?? ok}
    </p>
  );
}

/** Shown wherever the College Board name is used. */
export async function ApTrademarkNotice({ className = "" }: { className?: string }) {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  return <p className={`text-xs text-[color:var(--muted)] ${className}`}>{L("AP® ve College Board®, College Board’un tescilli markalarıdır; College Board, Netfener ile bağlantılı değildir ve Netfener’i onaylamaz.", "AP® and College Board® are registered trademarks of the College Board, which is not affiliated with, and does not endorse, Netfener.")}</p>;
}
