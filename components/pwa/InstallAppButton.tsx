"use client";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Download, Share, SquarePlus, X } from "lucide-react";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { t } from "@/lib/i18n";

type InstallPrompt = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: "accepted" | "dismissed" }> };

// The browser offers the install prompt once, early; keep it here so a button that renders later still has it.
let deferred: InstallPrompt | null = null;
let installed = false;
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((fn) => fn());
if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault(); // we show our own button instead of the browser's mini bar
    deferred = event as InstallPrompt;
    notify();
  });
  window.addEventListener("appinstalled", () => {
    installed = true;
    deferred = null;
    notify();
  });
}

const isStandalone = () =>
  window.matchMedia("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
const isIos = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

type State = "hidden" | "prompt" | "ios" | "manual";
function readState(): State {
  if (installed || isStandalone()) return "hidden";
  if (deferred) return "prompt";
  return isIos() ? "ios" : "manual";
}
const subscribe = (fn: () => void) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};

/**
 * "Netfener'i yükle": adds the site to the home screen / app list as an app. Uses the browser's own
 * install prompt where there is one (Chrome, Edge, Android); on iPhone and iPad it shows the Share →
 * Add to Home Screen steps. Hidden once the site already runs as the installed app.
 */
export function InstallAppButton({ className = "", compact = false }: { className?: string; compact?: boolean }) {
  const locale = useLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const state = useSyncExternalStore(subscribe, readState, () => "hidden" as State);
  const dialog = useRef<HTMLDialogElement>(null);
  const [help, setHelp] = useState<"ios" | "manual">("manual");

  useEffect(() => {
    // An installed app needs a service worker; this is the same one the phone notifications use.
    if ("serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js", { scope: "/", updateViaCache: "none" }).catch(() => undefined);
  }, []);

  if (state === "hidden") return null;

  async function install() {
    if (deferred) {
      const prompt = deferred;
      await prompt.prompt();
      const { outcome } = await prompt.userChoice;
      deferred = null;
      if (outcome === "accepted") installed = true;
      notify();
      return;
    }
    setHelp(state === "ios" ? "ios" : "manual");
    dialog.current?.showModal();
  }

  const label = L("Netfener'i yükle", "Install Netfener");
  return (
    <>
      <button type="button" onClick={install} className={className || "secondary-button !min-h-8 gap-1.5 whitespace-nowrap !px-3 !py-1 text-sm"} aria-label={label} title={L("Netfener'i cihazına uygulama olarak yükle", "Install Netfener on your device as an app")}>
        <Download size={16} aria-hidden="true" />
        <span className={compact ? "sr-only sm:not-sr-only" : undefined}>{compact ? L("Yükle", "Install") : label}</span>
      </button>
      <dialog ref={dialog} className="m-auto w-[min(92vw,420px)] rounded-2xl p-0 shadow-2xl backdrop:bg-black/40" aria-labelledby="install-app-title">
        <div className="p-5">
          <div className="flex items-start justify-between gap-3">
            <h2 id="install-app-title" className="text-lg font-bold">{label}</h2>
            <button type="button" className="ghost-button !min-h-8 !px-2" aria-label={L("Kapat", "Close")} onClick={() => dialog.current?.close()}><X size={18} aria-hidden="true" /></button>
          </div>
          {help === "ios" ? (
            <ol className="mt-3 grid gap-3 text-sm">
              <li className="flex items-center gap-2"><span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[color:var(--brand)] text-xs font-bold text-white">1</span> <span className="flex-1">{L("Safari'de alttaki", "In Safari, tap the")} <Share size={16} className="inline align-[-3px]" aria-label={L("Paylaş", "Share")} /> {L("Paylaş düğmesine dokun.", "Share button.")}</span></li>
              <li className="flex items-center gap-2"><span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[color:var(--brand)] text-xs font-bold text-white">2</span> <span className="flex-1"><SquarePlus size={16} className="inline align-[-3px]" aria-hidden="true" /> {L("“Ana Ekrana Ekle”yi seç.", "Choose “Add to Home Screen”.")}</span></li>
              <li className="flex items-center gap-2"><span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[color:var(--brand)] text-xs font-bold text-white">3</span> <span className="flex-1">{L("“Ekle”ye dokun. Netfener ana ekranında uygulama olarak açılır.", "Tap “Add”. Netfener opens from your home screen as an app.")}</span></li>
            </ol>
          ) : (
            <div className="mt-3 grid gap-2 text-sm">
              <p>{L("Tarayıcının menüsünü aç (⋮ ya da ⋯) ve şunlardan birini seç:", "Open your browser's menu (⋮ or ⋯) and choose one of:")}</p>
              <ul className="list-disc pl-5">
                <li>{L("“Uygulamayı yükle” / “Netfener'i yükle”", "“Install app” / “Install Netfener”")}</li>
                <li>{L("“Ana ekrana ekle”", "“Add to Home screen”")}</li>
                <li>{L("Safari (Mac): Dosya → “Dock'a ekle”", "Safari (Mac): File → “Add to Dock”")}</li>
              </ul>
              <p className="text-[color:var(--muted)]">{L("Chrome ve Edge en kolay yolu sunar.", "Chrome and Edge make this easiest.")}</p>
            </div>
          )}
        </div>
      </dialog>
    </>
  );
}
