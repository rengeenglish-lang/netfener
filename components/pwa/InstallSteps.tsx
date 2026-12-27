"use client";

import { CheckCircle2, Download, Share, SquarePlus } from "lucide-react";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { t } from "@/lib/i18n";
import { PushToggle } from "@/components/push/PushToggle";
import { INSTALL_PAGE, promptInstall, useInstallState } from "@/components/pwa/install-store";

const Num = ({ n }: { n: number }) => <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[color:var(--brand)] text-sm font-bold text-white">{n}</span>;

/** The install page: 1. install Netfener as an app, 2. turn on phone notifications. */
export function InstallSteps() {
  const locale = useLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const state = useInstallState();

  return (
    <ol className="grid gap-5">
      <li className="panel">
        <div className="flex items-center gap-3"><Num n={1} /><h2 className="text-lg font-bold">{L("Netfener'i yükle", "Install Netfener")}</h2></div>
        <div className="mt-3 text-sm">
          {state === "hidden" ? (
            <p className="flex items-center gap-2 font-semibold text-emerald-700"><CheckCircle2 size={18} aria-hidden="true" /> {L("Netfener bu cihazda uygulama olarak açık.", "Netfener is open as an app on this device.")}</p>
          ) : state === "prompt" ? (
            <button type="button" className="primary-button gap-2" onClick={() => void promptInstall()}><Download size={18} aria-hidden="true" /> {L("Netfener'i yükle", "Install Netfener")}</button>
          ) : state === "ios" ? (
            <ol className="grid gap-2">
              <li>{L("1) Safari'de alttaki", "1) In Safari, tap the")} <Share size={16} className="inline align-[-3px]" aria-label={L("Paylaş", "Share")} /> {L("Paylaş düğmesine dokun.", "Share button.")}</li>
              <li>{L("2)", "2)")} <SquarePlus size={16} className="inline align-[-3px]" aria-hidden="true" /> {L("“Ana Ekrana Ekle”yi seç, sonra “Ekle”ye dokun.", "Choose “Add to Home Screen”, then tap “Add”.")}</li>
              <li>{L("3) Ana ekranındaki Netfener simgesiyle aç ve 2. adıma geç.", "3) Open Netfener from its home-screen icon and go on to step 2.")}</li>
            </ol>
          ) : (
            <div className="grid gap-2">
              <p>{L("Tarayıcının menüsünü aç (⋮ ya da ⋯) ve “Uygulamayı yükle” ya da “Ana ekrana ekle”yi seç.", "Open your browser's menu (⋮ or ⋯) and choose “Install app” or “Add to Home screen”.")}</p>
              <p className="text-[color:var(--muted)]">{L("Safari (Mac): Dosya → “Dock'a ekle”. Chrome ve Edge en kolay yolu sunar.", "Safari (Mac): File → “Add to Dock”. Chrome and Edge make this easiest.")}</p>
            </div>
          )}
        </div>
      </li>
      <li className="panel">
        <div className="flex items-center gap-3"><Num n={2} /><h2 className="text-lg font-bold">{L("Bildirimleri aç", "Turn on notifications")}</h2></div>
        <p className="mt-2 text-sm text-[color:var(--muted)]">{L("Ders hatırlatmaları, sonuçlar, mesajlar ve sipariş bildirimleri telefonuna gelsin. Bildirime dokununca doğru sayfa açılır.", "Get lesson reminders, results, messages and order updates on your phone. Tapping a notification opens the right page.")}</p>
        <div className="mt-3"><PushToggle signInNext={INSTALL_PAGE} /></div>
      </li>
    </ol>
  );
}
