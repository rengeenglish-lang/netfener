"use client";
import { useActionState } from "react";
import {
  pauseSeoAction,
  refreshSeoInventoryAction,
  type SeoActionState,
} from "@/app/actions/admin-seo";
import { t } from "@/lib/i18n";
import { useLocale } from "@/components/i18n/LocaleProvider";
const initial: SeoActionState = { status: "idle" };
export function SeoControls({ kind }: { kind: "refresh" | "pause" }) {
  const locale = useLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const [state, action, pending] = useActionState(
    kind === "refresh" ? refreshSeoInventoryAction : pauseSeoAction,
    initial,
  );
  return (
    <form action={action} className="space-y-2">
      <button
        className={
          kind === "refresh"
            ? "primary-button"
            : "ghost-button border border-[color:var(--border)]"
        }
        disabled={pending}
      >
        {pending
          ? L("İşleniyor…", "Working…")
          : kind === "refresh"
            ? L("İçerik envanterini tara", "Scan the content inventory")
            : L("Autopilot'u duraklat", "Pause Autopilot")}
      </button>
      {state.message ? (
        <p
          role={state.status === "error" ? "alert" : "status"}
          className="max-w-lg text-sm"
        >
          {state.message}
        </p>
      ) : null}
    </form>
  );
}
