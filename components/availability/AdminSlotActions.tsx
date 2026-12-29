"use client";
import { useActionState } from "react";
import {
  manageSlotAction,
  type AvailabilityFormState,
} from "@/app/actions/group-availability";
import { t } from "@/lib/i18n";
import { useLocale } from "@/components/i18n/LocaleProvider";
export function AdminSlotActions({ id }: { id: string }) {
  const locale = useLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const [state, action, pending] = useActionState(
    manageSlotAction.bind(null, id),
    {} as AvailabilityFormState,
  );
  return (
    <form action={action} className="mt-5 space-y-3">
      <div className="flex flex-wrap gap-2">
        {[
          ["close", L("Kaydı kapat", "Close enrolment")],
          ["open", L("Kaydı yeniden aç", "Reopen enrolment")],
          ["cancel", L("Dersi iptal et", "Cancel the lesson")],
          ["duplicate", L("Gelecek haftaya kopyala", "Copy to next week")],
          ["delete", L("Dersi sil", "Delete the lesson")],
        ].map(([value, label]) => (
          <button
            key={value}
            className="secondary-button"
            disabled={pending}
            name="operation"
            value={value}
            onClick={(e) => {
              if (
                (value === "cancel" || value === "delete") &&
                !window.confirm(`${label}?`)
              )
                e.preventDefault();
            }}
          >
            {label}
          </button>
        ))}
      </div>
      {state.error && (
        <p role="alert" className="text-red-700">
          {state.error}
        </p>
      )}
      {state.success && (
        <p role="status" className="text-emerald-700">
          {state.success}
        </p>
      )}
    </form>
  );
}
