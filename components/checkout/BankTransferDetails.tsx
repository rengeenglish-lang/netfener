"use client";
import { useEffect, useState, useTransition } from "react";
import { Check, Copy, Eye, Landmark } from "lucide-react";
import { BANK_IBAN } from "@/lib/bank-transfer";
import { revealBankRecipientAction } from "@/app/actions/bank-transfer";
import { t } from "@/lib/i18n";
import { useLocale } from "@/components/i18n/LocaleProvider";

/** The revealed recipient name is hidden again after this long without any activity on the page. */
const HIDE_NAME_AFTER_MS = 2 * 60_000;

function CopyButton({ text, label }: { text: string; label: string }) {
  const locale = useLocale();
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      className="ghost-button !min-h-8 !px-2 !py-1 text-xs"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setCopied(true);
          window.setTimeout(() => setCopied(false), 2000);
        } catch {
          setCopied(false);
        }
      }}
    >
      {copied ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
      <span aria-live="polite">{copied ? t(locale, "Kopyalandı", "Copied") : label}</span>
    </button>
  );
}

/**
 * IBAN and recipient name, each with a copy button. The name isn't in the page until
 * L("Alıcı adını göster", "Show recipient name") fetches it, and it's hidden again after two minutes of inactivity.
 */
export function BankTransferDetails({ orderId }: { orderId?: string }) {
  const locale = useLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const [name, setName] = useState<string | null>(null);
  const [pending, start] = useTransition();

  useEffect(() => {
    if (!name) return;
    let timer = window.setTimeout(() => setName(null), HIDE_NAME_AFTER_MS);
    const active = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setName(null), HIDE_NAME_AFTER_MS);
    };
    const events = ["pointerdown", "pointermove", "keydown", "scroll", "touchstart", "wheel"] as const;
    for (const e of events) window.addEventListener(e, active, { passive: true });
    return () => {
      window.clearTimeout(timer);
      for (const e of events) window.removeEventListener(e, active);
    };
  }, [name]);

  return (
    <div className="rounded-xl border border-[color:var(--border)] bg-[color:var(--brand-soft)] p-4 text-left text-sm text-[color:var(--foreground)]">
      <p className="flex items-center gap-2 font-bold"><Landmark size={16} aria-hidden="true" /> {L("Havale / EFT bilgileri", "Bank transfer / EFT details")}</p>
      <dl className="mt-3 space-y-2">
        <div>
          <dt className="text-xs font-bold text-[color:var(--muted)]">IBAN</dt>
          <dd className="mt-0.5 flex flex-wrap items-center gap-2">
            <span className="font-mono text-base font-bold tracking-wide">{BANK_IBAN}</span>
            <CopyButton text={BANK_IBAN.replace(/\s/g, "")} label={L("IBAN'ı kopyala", "Copy IBAN")} />
          </dd>
        </div>
        <div>
          <dt className="text-xs font-bold text-[color:var(--muted)]">{L("Alıcı", "Recipient")}</dt>
          <dd className="mt-0.5 flex flex-wrap items-center gap-2" aria-live="polite">
            {name ? (
              <>
                <span className="font-bold">{name}</span>
                <CopyButton text={name} label={L("Adı kopyala", "Copy name")} />
              </>
            ) : (
              <button type="button" className="ghost-button !min-h-8 !px-2 !py-1 text-xs" disabled={pending} onClick={() => start(async () => setName(await revealBankRecipientAction()))}>
                <Eye size={14} aria-hidden="true" /> {L("Alıcı adını göster", "Show recipient name")}
              </button>
            )}
          </dd>
          {name ? <p className="mt-1 text-[11px] text-[color:var(--muted)]">{L("Güvenliğin için ad, 2 dakika işlem yapılmazsa yeniden gizlenir.", "For your security the name is hidden again after 2 minutes of inactivity.")}</p> : null}
        </div>
        {orderId ? (
          <div>
            <dt className="text-xs font-bold text-[color:var(--muted)]">{L("Açıklama", "Description")}</dt>
            <dd className="mt-0.5 flex flex-wrap items-center gap-2">
              <span className="font-mono font-bold">{orderId}</span>
              <CopyButton text={orderId} label="Kopyala" />
            </dd>
          </div>
        ) : null}
      </dl>
      <p className="mt-3 text-xs leading-5 text-[color:var(--muted)]">
        {orderId ? L("Havale açıklamasına sipariş numaranı yazmayı unutma. ", "Don’t forget to put your order number in the transfer description. ") : L("Siparişi oluşturduktan sonra havale açıklamasına sipariş numaranı yaz. ", "After creating the order, put your order number in the transfer description. ")}
        {L("Ödemen doğrulandığında erişimin açılır.", "Your access opens once your payment is verified.")}
      </p>
    </div>
  );
}
