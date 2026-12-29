"use client";

import { useActionState } from "react";
import { saveInvoiceSettingsAction, type InvoiceActionState } from "@/app/actions/admin-invoices";
import type { InvoiceSeller } from "@/lib/invoices/render";
import { t } from "@/lib/i18n";
import { useLocale } from "@/components/i18n/LocaleProvider";

export function InvoiceSettingsForm({ seller, taxRate }: { seller: InvoiceSeller; taxRate: number }) {
  const locale = useLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const [state, action, pending] = useActionState(saveInvoiceSettingsAction, { status: "idle" } as InvoiceActionState);
  const field = (name: keyof InvoiceSeller | "taxRate", label: string, value: string, hint?: string) => (
    <div>
      <label className="label" htmlFor={`inv-${name}`}>{label}</label>
      <input id={`inv-${name}`} name={name} defaultValue={value} className="auth-input" />
      {hint ? <p className="mt-1 text-xs text-[color:var(--muted)]">{hint}</p> : null}
    </div>
  );
  return (
    <form action={action} className="panel grid gap-4 sm:grid-cols-2">
      {field("name", L("Şirket unvanı", "Company name"), seller.name, L("Kenya'da kayıtlı tam unvan, örn. Netfener Ltd.", "Full name registered in Kenya, e.g. Netfener Ltd."))}
      {field("taxId", "KRA PIN", seller.taxId, L("Kenya vergi numarası (P0… ile başlar).", "Kenyan tax number (starts with P0…)."))}
      <div className="sm:col-span-2">
        <label className="label" htmlFor="inv-address">{L("Adres", "Address")}</label>
        <textarea id="inv-address" name="address" defaultValue={seller.address} rows={2} className="auth-input" />
      </div>
      {field("country", L("Ülke", "Country"), seller.country)}
      {field("trVatNumber", L("Türkiye KDV no (varsa)", "Turkish VAT no. (if any)"), seller.trVatNumber, L("Yabancı elektronik hizmet sağlayıcısı olarak GİB'e kayıtlıysanız.", "If you are registered with GİB as a foreign electronic service provider."))}
      {field("email", L("E-posta", "Email"), seller.email)}
      {field("phone", L("Telefon", "Phone"), seller.phone)}
      {field("taxRate", L("Fiyatlara dahil KDV oranı (%)", "VAT rate included in prices (%)"), String(taxRate), L("Faturada 'Dahil KDV' satırı için. 0 yazarsanız vergi satırı basılmaz.", "For the ‘VAT included’ line on invoices. Enter 0 and no tax line is printed."))}
      <div className="sm:col-span-2">
        <label className="label" htmlFor="inv-note">{L("Fatura alt notu", "Invoice footer note")}</label>
        <textarea id="inv-note" name="note" defaultValue={seller.note} rows={2} className="auth-input" placeholder={L("örn. Bu belge Netfener Ltd. (Kenya) tarafından düzenlenmiştir.", "e.g. This document is issued by Netfener Ltd. (Kenya).")} />
      </div>
      <div className="flex items-center gap-3 sm:col-span-2">
        <button type="submit" disabled={pending} className="primary-button">{pending ? L("Kaydediliyor…", "Saving…") : L("Kaydet", "Save")}</button>
        {state.message ? <p className={`text-sm font-semibold ${state.status === "error" ? "text-[color:var(--danger)]" : "text-emerald-700"}`}>{state.message}</p> : null}
      </div>
    </form>
  );
}
