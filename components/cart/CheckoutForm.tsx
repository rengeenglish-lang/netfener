"use client";

import { CheckoutConsents } from "@/components/checkout/CheckoutConsents";
import { CHECKOUT_ORDER_BUTTON, type ConsentConfiguration, type ConsentRequirements } from "@/lib/checkout-consent";
import { useActionState, useState } from "react";
import { placeOrderAction, type CheckoutFormState } from "@/app/actions/checkout";
import { formatTRY } from "@/lib/pricing";
import { BankTransferDetails } from "@/components/checkout/BankTransferDetails";
import { t } from "@/lib/i18n";
import { useLocale } from "@/components/i18n/LocaleProvider";

const initialState: CheckoutFormState = { status: "idle" };

export function CheckoutForm({ isGuest, defaultCoupon = "", consentRequirements, documentsDraft = false, consentConfiguration, shippingTotal = 0 }: { isGuest: boolean; defaultCoupon?: string; consentRequirements: ConsentRequirements; documentsDraft?: boolean; consentConfiguration: ConsentConfiguration; shippingTotal?: number }) {
  const locale = useLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const [state, formAction, pending] = useActionState(placeOrderAction, initialState);
  const [paymentMethod, setPaymentMethod] = useState<"MANUAL" | "PAYPAL">("PAYPAL");

  return (
    <form action={formAction} className="panel space-y-4">
      <input type="hidden" name="paymentMethod" value={paymentMethod} />
      <div>
        <p className="label">{L("Ödeme Yöntemi", "Payment method")}</p>
        <div className="mt-2 grid gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => setPaymentMethod("PAYPAL")}
            aria-pressed={paymentMethod === "PAYPAL"}
            disabled={pending}
            className={`rounded-xl border p-4 text-left transition ${paymentMethod === "PAYPAL" ? "border-[color:var(--brand)] bg-[color:var(--brand-soft)]" : "border-[color:var(--border)]"}`}
          >
            <span className="block font-bold text-[color:var(--foreground)]">{L("Kredi / Banka Kartı", "Credit / debit card")}</span>
            <span className="mt-1 block text-xs text-[color:var(--muted)]">{L("Kartınla güvenle ve anında öde.", "Pay securely and instantly by card.")}</span>
          </button>
          <button
            type="button"
            onClick={() => setPaymentMethod("MANUAL")}
            aria-pressed={paymentMethod === "MANUAL"}
            disabled={pending}
            className={`rounded-xl border p-4 text-left transition ${paymentMethod === "MANUAL" ? "border-[color:var(--brand)] bg-[color:var(--brand-soft)]" : "border-[color:var(--border)]"}`}
          >
            <span className="block font-bold text-[color:var(--foreground)]">{L("Banka Havalesi", "Bank transfer")}</span>
            <span className="mt-1 block text-xs text-[color:var(--muted)]">{L("IBAN’a havale veya EFT ile öde.", "Pay by bank transfer or EFT to our IBAN.")}</span>
          </button>
        </div>
      </div>
      {isGuest ? (
        <>
          <div>
            <label className="label" htmlFor="guestName">{L("Adın Soyadın", "Your full name")}</label>
            <input id="guestName" name="guestName" required className="auth-input" />
          </div>
          <div>
            <label className="label" htmlFor="guestEmail">{L("E-posta", "Email")}</label>
            <input id="guestEmail" name="guestEmail" type="email" required className="auth-input" />
          </div>
          <div>
            <label className="label" htmlFor="guestPhone">{L("Telefon", "Phone")}</label>
            <input id="guestPhone" name="guestPhone" required className="auth-input" />
          </div>
        </>
      ) : null}
      {shippingTotal > 0 ? (
        <fieldset className="rounded-xl border border-[color:var(--border)] p-4">
          <legend className="label px-1">{L("Teslimat Adresi", "Delivery address")}</legend>
          <p className="mb-3 text-xs text-[color:var(--muted)]">
            {L(`Basılı kitap siparişe özel basılır ve bu adrese kargolanır. Kargo ücreti ${formatTRY(shippingTotal)} olarak siparişe eklenir.`, `Printed books are printed to order and shipped to this address. Shipping of ${formatTRY(shippingTotal)} is added to the order.`)}
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="shipName">{L("Alıcı Adı Soyadı", "Recipient’s full name")}</label>
              <input id="shipName" name="shipName" required autoComplete="name" className="auth-input" />
            </div>
            <div>
              <label className="label" htmlFor="shipPhone">{L("Telefon", "Phone")}</label>
              <input id="shipPhone" name="shipPhone" required autoComplete="tel" className="auth-input" />
            </div>
            <div className="sm:col-span-2">
              <label className="label" htmlFor="shipLine1">{L("Adres", "Address")}</label>
              <input id="shipLine1" name="shipLine1" required autoComplete="address-line1" placeholder={L("Mahalle, cadde, sokak, kapı no", "Neighbourhood, street, building no.")} className="auth-input" />
            </div>
            <div className="sm:col-span-2">
              <label className="label" htmlFor="shipLine2">{L("Adres (devamı, opsiyonel)", "Address line 2 (optional)")}</label>
              <input id="shipLine2" name="shipLine2" autoComplete="address-line2" placeholder="Apartman, daire, kat" className="auth-input" />
            </div>
            <div>
              <label className="label" htmlFor="shipDistrict">{L("İlçe", "District")}</label>
              <input id="shipDistrict" name="shipDistrict" required autoComplete="address-level2" className="auth-input" />
            </div>
            <div>
              <label className="label" htmlFor="shipCity">{L("İl", "City")}</label>
              <input id="shipCity" name="shipCity" required autoComplete="address-level1" className="auth-input" />
            </div>
            <div>
              <label className="label" htmlFor="shipPostalCode">{L("Posta Kodu (opsiyonel)", "Postcode (optional)")}</label>
              <input id="shipPostalCode" name="shipPostalCode" inputMode="numeric" autoComplete="postal-code" className="auth-input" />
            </div>
            <div>
              <label className="label" htmlFor="shipNote">{L("Kargo Notu (opsiyonel)", "Delivery note (optional)")}</label>
              <input id="shipNote" name="shipNote" placeholder={L("Kapıcıya bırakılabilir", "Can be left with the doorman")} className="auth-input" />
            </div>
          </div>
        </fieldset>
      ) : null}
      <div>
        <label className="label" htmlFor="couponCode">{L("Kupon Kodu (opsiyonel)", "Coupon code (optional)")}</label>
        <input id="couponCode" name="couponCode" placeholder="PASS25" defaultValue={defaultCoupon} className="auth-input uppercase" />
      </div>
      {paymentMethod === "MANUAL" ? (
        <BankTransferDetails />
      ) : null}
      {locale === "en" ? <p className="rounded-xl bg-[color:var(--canvas)] p-3 text-xs leading-5 text-[color:var(--muted)]">The legal consents and the order button below are in Turkish, the binding language for purchases. They confirm that you have read the pre-contract information and the distance sales agreement, and that the order creates a payment obligation.</p> : null}
      <CheckoutConsents requirements={consentRequirements} pending={pending} documentsDraft={documentsDraft} configuration={consentConfiguration} />
      {state.status === "error" ? <p role="alert" className="rounded-xl border border-[color:var(--danger)] p-3 text-sm font-semibold text-[color:var(--danger)]">{state.message}</p> : null}
      <p className="text-xs leading-5 text-[color:var(--muted)]">{paymentMethod === "PAYPAL" ? L("Siparişi onayladıktan sonra ödeme adımına geçersiniz.", "After confirming the order you go on to the payment step.") : L("Siparişiniz ödeme bekler. Erişiminiz, havaleniz doğrulandıktan sonra açılır.", "Your order waits for payment. Your access opens once your transfer is verified.")}</p>
      <button type="submit" disabled={pending} className="primary-button min-h-14 w-full justify-center whitespace-normal px-4 py-4 text-center text-sm leading-6 disabled:cursor-wait disabled:opacity-60">
        {pending ? L("Sipariş oluşturuluyor…", "Creating your order…") : CHECKOUT_ORDER_BUTTON}
      </button>
    </form>
  );
}
