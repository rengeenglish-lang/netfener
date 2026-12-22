"use client";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { t } from "@/lib/i18n";
import { PaletteSwitcher } from "./PaletteSwitcher";
import { ThemeToggle } from "./ThemeToggle";
import { useSyncExternalStore } from "react";
import { DESIGN_STORAGE_KEY, interfaceDesign, type InterfaceDesign } from "@/lib/interface-design";

function subscribe(callback: () => void) {
  const sync = (event: StorageEvent) => {
    if (event.key === DESIGN_STORAGE_KEY) {
      document.documentElement.dataset.interface = interfaceDesign(event.newValue);
      callback();
    }
  };
  window.addEventListener("netfener-design-change", callback);
  window.addEventListener("storage", sync);
  return () => { window.removeEventListener("netfener-design-change", callback); window.removeEventListener("storage", sync); };
}
const snapshot = () => interfaceDesign(document.documentElement.dataset.interface);
const serverSnapshot = (): InterfaceDesign => "ios";
export function InterfaceSwitcher() {
  const locale = useLocale();
  const design = useSyncExternalStore(subscribe, snapshot, serverSnapshot);
  function choose(value: InterfaceDesign) {
    document.documentElement.dataset.interface = value;
    try { localStorage.setItem(DESIGN_STORAGE_KEY, value); } catch { /* Still switch for this page. */ }
    const url = new URL(window.location.href);
    url.searchParams.set("design", value);
    window.history.replaceState(window.history.state, "", url);
    window.dispatchEvent(new Event("netfener-design-change"));
  }
  return <div className="interface-toolbar">
    <span>{t(locale, "Görünüm", "Appearance")}</span>
    <div className="interface-switcher" role="group" aria-label={t(locale, "Arayüz görünümü", "Interface appearance")}>
    <button type="button" aria-pressed={design === "ios"} onClick={() => choose("ios")} title={t(locale, "iOS esintili görünüm", "iOS-inspired appearance")}>iOS</button>
    <button type="button" aria-pressed={design === "classic"} onClick={() => choose("classic")} title={t(locale, "Önceki tasarıma dön", "Use classic appearance")}>{t(locale, "Klasik", "Classic")}</button>
    <span aria-hidden="true" className="mx-1 h-5 border-l border-[color:var(--border)]" />
    <PaletteSwitcher className="interface-palette" />
    <ThemeToggle />
    </div>
  </div>;
}
