"use client";

import { useEffect, useState } from "react";
import { BellRing, X } from "lucide-react";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { t } from "@/lib/i18n";
import { isStandalone, readPushState, turnOnPush } from "@/components/push/push-client";
import { getPushPublicKeyAction } from "@/app/actions/push";

const SNOOZE_KEY = "nf:app-notify-snooze";
const SNOOZE_DAYS = 7;

/**
 * Inside the installed app only: right after installing (and now and then until they decide),
 * a signed-in user who hasn't turned notifications on is asked to, with one tap.
 */
export function AppNotifyPrompt() {
  const locale = useLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<"on" | "blocked" | "failed" | null>(null);

  useEffect(() => {
    if (!isStandalone()) return;
    try {
      if (Number(localStorage.getItem(SNOOZE_KEY)) > Date.now()) return;
    } catch {
      return;
    }
    let cancelled = false;
    (async () => {
      if ((await readPushState()) !== "off") return; // already on, blocked or unsupported
      if (!(await getPushPublicKeyAction())) return; // signed out: notifications belong to an account
      if (!cancelled) setOpen(true);
    })().catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);

  function later() {
    try {
      localStorage.setItem(SNOOZE_KEY, String(Date.now() + SNOOZE_DAYS * 24 * 60 * 60 * 1000));
    } catch {
      /* private mode */
    }
    setOpen(false);
  }

  async function enable() {
    setBusy(true);
    const result = await turnOnPush();
    setBusy(false);
    if (result === "on") {
      setDone("on");
      window.setTimeout(() => setOpen(false), 2500);
    } else if (result === "blocked") setDone("blocked");
    else if (result === "off") later();
    else setDone("failed");
  }

  if (!open) return null;
  return (
    <div role="dialog" aria-label={L("Bildirimleri aç", "Turn on notifications")} className="fixed inset-x-0 bottom-0 z-[70] flex justify-center px-3 pb-[max(12px,env(safe-area-inset-bottom))]">
      <div className="w-full max-w-md rounded-2xl border border-[color:var(--border)] bg-white p-4 shadow-[0_-12px_40px_rgba(0,0,0,.18)]">
        <div className="flex items-start gap-3">
          <BellRing className="mt-0.5 shrink-0 text-[color:var(--brand)]" size={24} aria-hidden="true" />
          <div className="min-w-0 flex-1 text-sm">
            <p className="font-bold">{done === "on" ? L("Bildirimler açık ✓", "Notifications are on ✓") : L("Bildirimleri aç", "Turn on notifications")}</p>
            <p className="text-[color:var(--muted)]">
              {done === "on"
                ? L("Netfener bildirimleri artık bu telefona gelecek.", "Netfener notifications will now come to this phone.")
                : done === "blocked"
                  ? L("Bildirim izni kapalı. Telefonun Ayarlar → Bildirimler → Netfener bölümünden açabilirsin.", "Notifications are blocked. Turn them on in your phone's Settings → Notifications → Netfener.")
                  : done === "failed"
                    ? L("Bildirimler açılamadı. Bildirimler sayfasından tekrar dene.", "Couldn't turn notifications on. Try again from the Notifications page.")
                    : L("Ders hatırlatmaları, sonuçlar ve mesajlar telefonuna gelsin. Dokununca doğru sayfa açılır.", "Get lesson reminders, results and messages on your phone. Tap one to open the right page.")}
            </p>
          </div>
          <button type="button" onClick={later} className="ghost-button !min-h-8 shrink-0 !px-2" aria-label={L("Sonra", "Later")}><X size={18} aria-hidden="true" /></button>
        </div>
        {done ? null : (
          <div className="mt-3 flex justify-end gap-2">
            <button type="button" onClick={later} className="ghost-button text-sm">{L("Sonra", "Later")}</button>
            <button type="button" onClick={enable} disabled={busy} className="primary-button text-sm">{L("Bildirimleri aç", "Turn on notifications")}</button>
          </div>
        )}
      </div>
    </div>
  );
}
