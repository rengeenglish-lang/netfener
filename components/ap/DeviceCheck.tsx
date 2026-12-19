"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Loader2, MonitorCheck, TriangleAlert, X } from "lucide-react";
import { deviceChecks, deviceVerdict, type DeviceCheck as Row, type DeviceFacts } from "@/lib/ap";
import { t } from "@/lib/i18n";
import { useLocale } from "@/components/i18n/LocaleProvider";

/** Reads what the browser reports and times a round trip to Netfener. Nothing is sent or stored. */
async function gatherFacts(): Promise<DeviceFacts> {
  const nav = navigator as Navigator & { deviceMemory?: number; userAgentData?: { mobile?: boolean; platform?: string } };
  let storageWorks = false;
  try {
    localStorage.setItem("ap-device-check", "1");
    storageWorks = localStorage.getItem("ap-device-check") === "1";
    localStorage.removeItem("ap-device-check");
  } catch {}
  let storageFreeMb: number | null = null;
  try {
    const est = await navigator.storage?.estimate?.();
    if (est?.quota !== undefined) storageFreeMb = Math.round((est.quota - (est.usage ?? 0)) / 1_048_576);
  } catch {}
  let latencyMs: number | null = null;
  let clockSkewMs: number | null = null;
  try {
    const t0 = Date.now();
    const res = await fetch("/ap/device-check", { cache: "no-store" });
    const t1 = Date.now();
    const { now } = (await res.json()) as { now: number };
    latencyMs = t1 - t0;
    clockSkewMs = (t0 + t1) / 2 - now;
  } catch {}
  return {
    userAgent: navigator.userAgent,
    platform: nav.userAgentData?.platform ?? navigator.platform ?? "",
    mobile: Boolean(nav.userAgentData?.mobile ?? /Mobi/.test(navigator.userAgent)),
    modernBrowser: typeof fetch === "function" && typeof IntersectionObserver === "function" && typeof structuredClone === "function" && CSS.supports("display", "grid"),
    memoryGb: typeof nav.deviceMemory === "number" ? nav.deviceMemory : null,
    storageFreeMb,
    storageWorks,
    cookies: navigator.cookieEnabled,
    screen: { width: window.screen.width, height: window.screen.height },
    online: navigator.onLine,
    latencyMs,
    clockSkewMs,
  };
}

const ICON = {
  ok: <span className="grid size-6 shrink-0 place-items-center rounded-full bg-green-700 text-white"><Check size={14} aria-hidden="true" /></span>,
  warn: <span className="grid size-6 shrink-0 place-items-center rounded-full bg-amber-500 text-white"><TriangleAlert size={13} aria-hidden="true" /></span>,
  fail: <span className="grid size-6 shrink-0 place-items-center rounded-full bg-red-600 text-white"><X size={14} aria-hidden="true" /></span>,
};
const SAY = { ok: "passed", warn: "passed with a note", fail: "needs fixing" };
const SAY_TR = { ok: "geçti", warn: "notla geçti", fail: "düzeltilmeli" };

/** L("Cihazınızı test edin", "Test your device"): a checklist with a tick for each requirement this device meets. */
export function DeviceCheck({ className = "" }: { className?: string }) {
  const locale = useLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const dialog = useRef<HTMLDialogElement>(null);
  const [rows, setRows] = useState<Row[] | null>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    let live = true;
    void gatherFacts().then((f) => live && setRows(deviceChecks(f, locale)));
    return () => {
      live = false;
    };
  }, [open, locale]);

  const verdict = rows ? deviceVerdict(rows, locale) : null;
  return (
    <>
      <button
        type="button"
        onClick={() => {
          setRows(null);
          setOpen(true);
          dialog.current?.showModal();
        }}
        className={`ghost-button inline-flex items-center gap-1.5 ${className}`}
      >
        <MonitorCheck size={16} aria-hidden="true" /> {L("Cihazınızı test edin", "Test your device")}
      </button>
      <dialog
        ref={dialog}
        lang={locale}
        aria-labelledby="device-check-title"
        onClose={() => setOpen(false)}
        className="m-auto w-[min(460px,calc(100vw-32px))] rounded-2xl border-0 bg-white p-0 text-slate-900 shadow-2xl backdrop:bg-[#1d4ed8]/80"
      >
        <div className="p-6 text-center sm:p-8">
          <h2 id="device-check-title" className="text-xl font-black leading-tight">{verdict ? verdict.title : L("Bu cihaz kontrol ediliyor…", "Checking this device…")}</h2>
          <p className="mt-2 text-sm text-slate-600">{L("Bu kontrolü kullanacağınız cihazda, denemeye olabildiğince yakın bir zamanda yapın. Hiçbir şey gönderilmez veya kaydedilmez.", "Run this check on the device you will use, as close to the mock as possible. Nothing is sent or saved.")}</p>
          {rows ? (
            <ul className="mx-auto mt-5 max-w-sm space-y-3 text-left" aria-live="polite">
              {rows.map((r) => (
                <li key={r.id} className="flex items-start gap-3">
                  {ICON[r.status]}
                  <span>
                    <span className="block font-semibold">{r.label}<span className="sr-only">: {(locale === "tr" ? SAY_TR : SAY)[r.status]}</span></span>
                    {r.status !== "ok" ? <span className="block text-xs text-slate-600">{r.detail}</span> : null}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-6 flex items-center justify-center gap-2 text-sm font-semibold" role="status"><Loader2 size={18} className="animate-spin" aria-hidden="true" /> {L("Kontroller yapılıyor", "Running checks")}</p>
          )}
          <button type="button" autoFocus onClick={() => dialog.current?.close()} className="mt-7 w-40 rounded-full border border-slate-900 bg-[#1d4ed8] py-2.5 text-sm font-black text-white">{L("Tamam", "Done")}</button>
        </div>
      </dialog>
    </>
  );
}
