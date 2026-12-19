"use client";
import { SeoForm } from "./SeoForm";
import { useActionState } from "react";
import { saveKeywordAction } from "@/app/actions/admin-seo-keywords";
import { INTENT_LABELS, INTENT_LABELS_EN, type KeywordInput } from "@/lib/seo/keywords";
import { t } from "@/lib/i18n";
import { useLocale } from "@/components/i18n/LocaleProvider";
export function SeoKeywordForm({
  exams,
  initial,
}: {
  exams: { id: string; name: string }[];
  initial?: KeywordInput & { id: string; revision: number; archived: boolean };
}) {
  const locale = useLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const [state, action, pending] = useActionState(saveKeywordAction, {
    message: "",
    ok: false,
    revision: initial?.revision,
  });
  const field =
    "mt-1 w-full rounded-lg border border-[color:var(--border)] bg-[color:var(--surface)] p-3 focus-ring";
  return (
    <SeoForm
      pending={pending}
      onSave={(form) => {
        const input = {
          keyword: String(form.get("keyword")),
          languageCode: String(form.get("languageCode")),
          market: String(form.get("market")),
          intent: String(form.get("intent")),
          examId: String(form.get("examId")) || null,
          sourceNote: String(form.get("sourceNote")),
          ...(initial
            ? {
                id: initial.id,
                revision: state.revision ?? initial.revision,
                archived: form.get("archived") === "on",
              }
            : {}),
        };
        const payload = new FormData();
        payload.set("payload", JSON.stringify(input));
        action(payload);
      }}
      className="space-y-4"
    >
      <label className="block">
        {L("Anahtar kelime", "Keyword")}
        <input
          name="keyword"
          required
          minLength={2}
          maxLength={160}
          defaultValue={initial?.keyword}
          className={field}
        />
      </label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label>
          {L("Dil", "Language")}
          <input
            name="languageCode"
            required
            maxLength={20}
            defaultValue={initial?.languageCode ?? "tr-TR"}
            className={field}
          />
        </label>
        <label>
          {L("Pazar (ülke kodu)", "Market (country code)")}
          <input
            name="market"
            required
            pattern="[A-Z]{2}"
            defaultValue={initial?.market ?? "TR"}
            className={field}
          />
        </label>
      </div>
      <label className="block">
        {L("Arama amacı (editör değerlendirmesi)", "Search intent (editor’s judgement)")}
        <select
          aria-label={L("Arama amacı (editör değerlendirmesi)", "Search intent (editor’s judgement)")}
          name="intent"
          defaultValue={initial?.intent ?? "UNKNOWN"}
          className={field}
        >
          {Object.entries(locale === "en" ? INTENT_LABELS_EN : INTENT_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </label>
      <label className="block">
        {L("Sınav", "Exam")}
        <select
          aria-label={L("Sınav", "Exam")}
          name="examId"
          defaultValue={initial?.examId ?? ""}
          className={field}
        >
          <option value="">{L("Genel / seçilmedi", "General / none chosen")}</option>
          {exams.map((e) => (
            <option key={e.id} value={e.id}>
              {e.name}
            </option>
          ))}
        </select>
      </label>
      <label className="block">
        {L("Araştırma kaynağı ve öğrenci ihtiyacı", "Research source and student need")}
        <textarea
          aria-label={L("Araştırma kaynağı ve öğrenci ihtiyacı", "Research source and student need")}
          name="sourceNote"
          required
          minLength={5}
          maxLength={2000}
          rows={3}
          defaultValue={initial?.sourceNote}
          className={field}
        />
      </label>
      {initial ? (
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            name="archived"
            defaultChecked={initial.archived}
          />
          {L("Arşivle", "Archive")}
        </label>
      ) : null}
      <button disabled={pending} className="primary-button">
        {pending ? L("Kaydediliyor…", "Saving…") : L("Anahtar kelimeyi kaydet", "Save keyword")}
      </button>
      <p role="status" aria-live="polite">
        {state.message}
      </p>
    </SeoForm>
  );
}
