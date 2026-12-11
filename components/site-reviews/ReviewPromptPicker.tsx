"use client";
import { REVIEW_PROMPTS, REVIEW_PROMPTS_EN, toggleReviewLine } from "@/lib/review-prompts";
import { t } from "@/lib/i18n";
import { useLocale } from "@/components/i18n/LocaleProvider";

export function ReviewPromptPicker({ value, onChange }: { value: string; onChange: (body: string) => void }) {
  const locale = useLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  return <details className="rounded-2xl border border-[color:var(--border)] bg-[color:var(--canvas)] p-4" open>
    <summary className="cursor-pointer font-semibold">{L("Yorumunu kolayca oluştur", "Build your review easily")}</summary>
    <p className="mt-2 text-xs leading-6 text-[color:var(--muted)]">{L("Yalnızca deneyimini yansıtan seçenekleri işaretle. Seçtiklerin yorumuna eklenir; aşağıdaki metni değiştirebilir veya tamamen kendi yorumunu yazabilirsin. Seçim yapmak yorumu yayınlamaz.", "Tick only the options that reflect your experience. Your choices are added to your review; you can edit the text below or write your own review entirely. Ticking options doesn't publish the review.")}</p>
    <div className="mt-4 grid gap-4 sm:grid-cols-2">{(locale === "en" ? REVIEW_PROMPTS_EN : REVIEW_PROMPTS).map(group => <fieldset key={group.category}>
      <legend className="mb-2 text-sm font-semibold">{group.category}</legend>
      <div className="space-y-2">{group.choices.map(choice => {
        const line = `${group.category}: ${choice.text}`;
        const checked = value.split("\n").includes(line);
        return <label key={choice.label} className="flex items-start gap-2 text-sm leading-6" title={choice.text}>
          <input type="checkbox" checked={checked} disabled={!checked && value.length + line.length + 1 > 4000} onChange={event => onChange(toggleReviewLine(value, line, event.target.checked))} className="mt-1 size-4 shrink-0" />{choice.label}
        </label>;
      })}</div>
    </fieldset>)}</div>
  </details>;
}
