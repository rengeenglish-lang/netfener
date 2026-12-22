"use client";

import { useState, useTransition } from "react";
import { backfillHubspotAction } from "@/app/actions/admin-settings";
import { t } from "@/lib/i18n";
import { useLocale } from "@/components/i18n/LocaleProvider";

/** Sends earlier wheel entrants to HubSpot marketing contacts, in batches, from the owner's settings. */
export function HubspotBackfillForm({ configured, pending: initialPending, synced: initialSynced }: { configured: boolean; pending: number; synced: number }) {
  const locale = useLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const [pending, setPending] = useState(initialPending);
  const [synced, setSynced] = useState(initialSynced);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [running, start] = useTransition();

  return (
    <div className="panel max-w-md space-y-4">
      <p className="text-sm">
        {L("HubSpot’ta olan çark katılımcısı:", "Wheel entrants in HubSpot:")} <strong>{synced}</strong> · {L("Gönderilmeyi bekleyen:", "Waiting to be sent:")} <strong>{pending}</strong>
      </p>
      {!configured ? (
        <p className="text-sm text-[color:var(--muted)]">
          {L("Önce Vercel’de HUBSPOT_ACCESS_TOKEN ortam değişkenini ekleyip siteyi yeniden yayınlayın; sonra bu düğme çalışır.", "First add the HUBSPOT_ACCESS_TOKEN environment variable in Vercel and redeploy; then this button works.")}
        </p>
      ) : null}
      <button
        type="button"
        className="primary-button"
        disabled={!configured || running || pending === 0}
        onClick={() =>
          start(async () => {
            const r = await backfillHubspotAction();
            setPending(r.remaining);
            setSynced((n) => n + r.sent);
            setMessage(!r.configured
              ? { ok: false, text: L("HubSpot anahtarı bulunamadı.", "No HubSpot token found.") }
              : r.failed
                ? { ok: false, text: L(`${r.sent} kişi gönderildi, ${r.failed} kişi gönderilemedi (anahtarın izinlerini kontrol edin). Kalan: ${r.remaining}.`, `${r.sent} sent, ${r.failed} could not be sent (check the token's scope). Remaining: ${r.remaining}.`) }
                : { ok: true, text: L(`${r.sent} kişi HubSpot’a gönderildi. Kalan: ${r.remaining}.`, `${r.sent} sent to HubSpot. Remaining: ${r.remaining}.`) });
          })
        }
      >
        {running ? L("Gönderiliyor…", "Sending…") : L("Önceki katılımcıları HubSpot’a gönder", "Send earlier entrants to HubSpot")}
      </button>
      <p className="text-xs text-[color:var(--muted)]">{L("Yalnızca çarkta kampanya e-postalarına onay verenler gönderilir (her katılımcı onay verir). Daha önce gönderilenler tekrar gönderilmez; tek seferde en fazla 150 kişi gönderilir.", "Only people who agreed to campaign emails on the wheel are sent (every entrant agrees). Anyone already sent is skipped; up to 150 people are sent per click.")}</p>
      {message ? <p role="status" className={`text-sm font-semibold ${message.ok ? "text-[color:var(--success)]" : "text-red-700"}`}>{message.text}</p> : null}
    </div>
  );
}
