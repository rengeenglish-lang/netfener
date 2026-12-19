"use client";
import { useActionState } from "react";
import { importCurriculumPlansAction } from "@/app/actions/admin-curriculum";
import { t } from "@/lib/i18n";
import { useLocale } from "@/components/i18n/LocaleProvider";

export function ImportCurriculumPlans() {
  const locale = useLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const [state, action, pending] = useActionState(importCurriculumPlansAction, { message: "", success: false });
  return <form action={action} className="mt-4 space-y-3">
    <button type="submit" disabled={pending} className="primary-button focus-ring disabled:opacity-60">
      {pending ? L("Planlar kaydediliyor…", "Saving plans…") : L("Onaylı planları taslak olarak ekle", "Add the approved plans as drafts")}
    </button>
    <p role="status" className="text-sm">{state.message}</p>
  </form>;
}
