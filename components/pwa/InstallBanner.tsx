"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import Image from "next/image";
import { Download, X } from "lucide-react";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { t } from "@/lib/i18n";
import { INSTALL_PAGE, promptInstall, useInstallState } from "@/components/pwa/install-store";
import { INSTALL_BANNER_SNOOZE_DAYS, mayShowInstallBanner } from "@/lib/install-banner";

const SNOOZE_KEY = "nf:install-banner-snooze";
const SEEN_KEY = "nf:install-banner-seen";
const SHOW_AFTER_MS = 20_000;
const RETRY_MS = 10_000;
const STAY_MS = 15_000;

/**
 * "Netfener'i yükle" banner: drops down from the top 20 seconds into a visit (after any other pop-up), now and then.
 * At most once per visit; "Şimdi değil" keeps it away for a few days. Never shown in the installed
 * app, on the install page itself, or during an exam (it sits inside OutsideExamScreen).
 */
export function InstallBanner() {
  const locale = useLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const state = useInstallState();
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const eligible = state !== "hidden" && pathname !== INSTALL_PAGE;
  useEffect(() => {
    if (!eligible) return;
    let allowed = false;
    try {
      allowed = mayShowInstallBanner(localStorage.getItem(SNOOZE_KEY), sessionStorage.getItem(SEEN_KEY));
    } catch {
      allowed = false;
    }
    if (!allowed) return;
    let hide = 0;
    let show = 0;
    const tryShow = () => {
      // Another pop-up (the discount wheel, a dialog) is open: wait for it to close.
      if (document.querySelector('div.fixed.inset-0[role="presentation"], dialog[open]')) {
        show = window.setTimeout(tryShow, RETRY_MS);
        return;
      }
      try {
        sessionStorage.setItem(SEEN_KEY, "1");
      } catch {
        /* private mode */
      }
      setOpen(true);
      hide = window.setTimeout(() => setOpen(false), STAY_MS);
    };
    show = window.setTimeout(tryShow, SHOW_AFTER_MS);
    return () => {
      window.clearTimeout(show);
      window.clearTimeout(hide);
    };
  }, [eligible]);

  function snooze() {
    try {
      localStorage.setItem(SNOOZE_KEY, String(Date.now() + INSTALL_BANNER_SNOOZE_DAYS * 24 * 60 * 60 * 1000));
    } catch {
      /* private mode */
    }
    setOpen(false);
  }

  async function install() {
    setOpen(false);
    if (!(await promptInstall())) router.push(INSTALL_PAGE); // no one-tap prompt here: show the steps
  }

  if (!eligible) return null;
  return (
    <div
      // A banner, not a dialog: it never blocks the page, and pop-ups that wait for open dialogs (the inactivity help) still show.
      role="region"
      aria-label={L("Netfener'i yükle", "Install Netfener")}
      aria-hidden={!open}
      inert={!open}
      className={`fixed inset-x-0 top-0 z-[70] flex justify-center px-3 pt-3 transition-transform duration-500 ease-out ${open ? "translate-y-0" : "-translate-y-[120%]"}`}
    >
      <div className="flex w-full max-w-xl items-center gap-3 rounded-2xl border border-[color:var(--border)] bg-white p-3 shadow-[0_18px_40px_rgba(0,0,0,.18)]">
        <Image src="/icon-192.png" alt="" width={40} height={40} className="h-10 w-10 shrink-0 rounded-xl" />
        <div className="min-w-0 flex-1 text-sm">
          <p className="font-bold">{L("Netfener'i telefonuna yükle", "Install Netfener on your phone")}</p>
          <p className="text-[color:var(--muted)]">{L("Tek dokunuşla aç, bildirimleri kaçırma.", "Open it in one tap and never miss a notification.")}</p>
        </div>
        <button type="button" onClick={install} className="primary-button !min-h-9 shrink-0 gap-1.5 !px-3 !py-1.5 text-sm"><Download size={16} aria-hidden="true" /> {L("Yükle", "Install")}</button>
        <button type="button" onClick={snooze} className="ghost-button !min-h-9 shrink-0 !px-2" aria-label={L("Şimdi değil", "Not now")} title={L("Şimdi değil", "Not now")}><X size={18} aria-hidden="true" /></button>
      </div>
    </div>
  );
}
