"use client";

import { useEffect, useState } from "react";
import { wheelAccessAction } from "@/app/actions/wheel";
import { OPEN_WHEEL_EVENT } from "@/components/promo/SpinWheelPopup";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { t } from "@/lib/i18n";

/** "Spin the wheel" for signed-in members renewing or upgrading; opens the wheel's popup. */
export function WheelButton({ className = "ghost-button" }: { className?: string }) {
  const locale = useLocale();
  const [show, setShow] = useState(false);
  useEffect(() => {
    let live = true;
    wheelAccessAction().then((a) => live && setShow(a.enabled && a.signedIn)).catch(() => undefined);
    return () => { live = false; };
  }, []);
  if (!show) return null;
  return (
    <button type="button" onClick={() => window.dispatchEvent(new Event(OPEN_WHEEL_EVENT))} className={className}>
      🎡 {t(locale, "Çarkı çevir, indirim kazan", "Spin the wheel for a discount")}
    </button>
  );
}
