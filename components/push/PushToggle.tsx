"use client";

import { useEffect, useState } from "react";
import { BellRing, BellOff } from "lucide-react";
import { removePushSubscriptionAction } from "@/app/actions/push";
import { readPushState, turnOnPush } from "@/components/push/push-client";
import { t } from "@/lib/i18n";
import { useLocale } from "@/components/i18n/LocaleProvider";

type State = "loading" | "unsupported" | "ios-install" | "blocked" | "off" | "on" | "busy" | "signed-out";

/** L("Telefon bildirimleri", "Phone notifications"): turns Web Push on or off for this device. */
export function PushToggle({ signInNext = "/dashboard/notifications" }: { signInNext?: string } = {}) {
  const locale = useLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const [state, setState] = useState<State>("loading");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    readPushState().then((next) => !cancelled && setState(next)).catch(() => !cancelled && setState("unsupported"));
    return () => {
      cancelled = true;
    };
  }, []);

  async function turnOn() {
    setState("busy");
    setError(null);
    const next = await turnOnPush();
    if (next === "failed") {
      setError(L("Bildirimler açılamadı. Lütfen tekrar dene.", "Notifications couldn't be turned on. Please try again."));
      return setState("off");
    }
    setState(next);
  }

  async function turnOff() {
    setState("busy");
    const registration = await navigator.serviceWorker.ready;
    const sub = await registration.pushManager.getSubscription();
    if (sub) {
      await removePushSubscriptionAction(sub.endpoint);
      await sub.unsubscribe();
    }
    setState("off");
  }

  const box = "flex flex-wrap items-center gap-3 rounded-2xl border border-[color:var(--border)] bg-white p-4";
  if (state === "loading") return null;
  return (
    <div className={box}>
      {state === "on" ? <BellRing className="text-emerald-600" size={22} aria-hidden="true" /> : <BellOff className="text-[color:var(--muted)]" size={22} aria-hidden="true" />}
      <div className="min-w-[12rem] flex-1 text-sm">
        <p className="font-bold">{L("Telefon bildirimleri", "Phone notifications")}</p>
        <p className="text-[color:var(--muted)]">
          {state === "on" && L("Açık: bildirimlerin bu cihaza da geliyor.", "On: your notifications also come to this device.")}
          {(state === "off" || state === "busy") && L("Ders hatırlatmaları, sipariş ve koçluk bildirimleri telefonuna da gelsin.", "Get lesson reminders, order and coaching notifications on your phone too.")}
          {state === "blocked" && L("Tarayıcı ayarlarında Netfener için bildirim izni kapalı. Açmak için adres çubuğundaki kilit simgesinden izin ver.", "Notifications for Netfener are blocked in your browser settings. Allow them from the lock icon in the address bar.")}
          {state === "signed-out" && L("Bildirimler hesabına gelir: önce giriş yap.", "Notifications belong to your account: sign in first.")}
          {state === "unsupported" && L("Bu tarayıcı anlık bildirimleri desteklemiyor.", "This browser doesn't support push notifications.")}
          {state === "ios-install" && L("iPhone/iPad'de önce Safari'de Paylaş → “Ana Ekrana Ekle” ile Netfener'i ekle, sonra uygulamadan bu sayfayı açıp bildirimleri aç.", "On iPhone/iPad, first add Netfener in Safari with Share → “Add to Home Screen”, then open this page from the app and turn notifications on.")}
        </p>
        {error ? <p className="mt-1 font-semibold text-[color:var(--danger)]">{error}</p> : null}
      </div>
      {state === "off" || state === "busy" ? (
        <button type="button" onClick={turnOn} disabled={state === "busy"} className="primary-button text-sm">{L("Bildirimleri aç", "Turn on notifications")}</button>
      ) : state === "signed-out" ? (
        <a href={`/sign-in?next=${encodeURIComponent(signInNext)}`} className="primary-button text-sm">{L("Giriş yap", "Sign in")}</a>
      ) : state === "on" ? (
        <button type="button" onClick={turnOff} className="ghost-button text-sm">{L("Kapat", "Turn off")}</button>
      ) : null}
    </div>
  );
}
