"use client";

import { useState, useTransition } from "react";
import { updateWheelEnabledAction } from "@/app/actions/admin-settings";
import { t } from "@/lib/i18n";
import { useLocale } from "@/components/i18n/LocaleProvider";

export function WheelToggleForm({ initialEnabled }: { initialEnabled: boolean }) {
  const locale = useLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const [enabled, setEnabled] = useState(initialEnabled);
  const [message, setMessage] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  return (
    <div className="panel max-w-md space-y-4">
      <p className="text-sm">{L("Çark popup’ı şu anda", "The wheel popup is currently")} <strong>{enabled ? L("açık", "on") : L("kapalı", "off")}</strong>.</p>
      <button
        type="button"
        disabled={pending}
        onClick={() =>
          startTransition(async () => {
            const result = await updateWheelEnabledAction(!enabled);
            setEnabled(!enabled);
            setMessage(result.message ?? null);
          })
        }
        className="primary-button"
      >
        {pending ? L("Kaydediliyor…", "Saving…") : enabled ? L("Çarkı kapat", "Turn the wheel off") : L("Çarkı aç", "Turn the wheel on")}
      </button>
      {message ? <p className="text-sm font-semibold text-[color:var(--success)]">{message}</p> : null}
    </div>
  );
}
