"use client";

import { useActionState } from "react";
import { updateMarketingPrefsAction, type MarketingPrefsState } from "@/app/actions/consent";
import { MARKETING_CHANNELS, MARKETING_CONSENT_TEXT, type MarketingKey } from "@/lib/consent";
import { t } from "@/lib/i18n";
import { useLocale } from "@/components/i18n/LocaleProvider";

export function MarketingPreferencesForm({ values }: { values: Record<MarketingKey, boolean> }) {
  const locale = useLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const [state, action, pending] = useActionState(updateMarketingPrefsAction, { status: "idle" } as MarketingPrefsState);
  return (
    <form action={action} className="dashboard-panel space-y-3">
      <h2 className="text-lg font-extrabold">{L("İletişim tercihlerim", "My contact preferences")}</h2>
      <p className="text-sm text-[color:var(--muted)]">
        {locale === "en" ? <>Choose the channels on which Netfener may send you marketing messages (the binding consent text is in Turkish: <span lang="tr">{MARKETING_CONSENT_TEXT}</span>). Order, lesson and account emails are sent regardless of this choice.</> : <>{MARKETING_CONSENT_TEXT} Sipariş, ders ve hesap e-postaları bu tercihten bağımsız olarak gönderilir.</>}{" "}
        <a href="/legal/acik-riza-metni" target="_blank" className="underline">{L("Açık Rıza Metni", "Explicit Consent Text (in Turkish)")}</a>
      </p>
      <div className="space-y-2">
        {MARKETING_CHANNELS.map((c) => (
          <label key={c.key} className="flex items-center gap-2 text-sm">
            <input type="checkbox" name={c.key} defaultChecked={values[c.key]} className="size-4" />
            {locale === "en" ? c.labelEn : c.label}
          </label>
        ))}
      </div>
      <div className="flex items-center gap-3">
        <button type="submit" disabled={pending} className="primary-button text-sm">{pending ? L("Kaydediliyor…", "Saving…") : L("Tercihleri kaydet", "Save preferences")}</button>
        {state.message ? <p className={`text-sm font-semibold ${state.status === "error" ? "text-[color:var(--danger)]" : "text-emerald-700"}`}>{state.message}</p> : null}
      </div>
      <p className="text-xs text-[color:var(--muted)]">
        {locale === "en" ? <>You can change your cookie choices with the <strong>Cookie preferences</strong> link at the bottom of the page.</> : <>Çerez tercihlerini sayfanın altındaki <strong>Çerez tercihleri</strong> bağlantısından değiştirebilirsin.</>}
      </p>
    </form>
  );
}
