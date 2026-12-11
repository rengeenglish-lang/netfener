"use client";
import { useActionState } from "react";
import { updateTryUsdRateAction, type UpdateRateState } from "@/app/actions/admin-settings";
import { t } from "@/lib/i18n";
import { useLocale } from "@/components/i18n/LocaleProvider";

const initialState: UpdateRateState = { status: "idle" };

export function TryUsdRateForm({ currentRate }: { currentRate: string }) {
  const locale = useLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const [state, formAction, pending] = useActionState(updateTryUsdRateAction, initialState);

  return (
    <form action={formAction} className="panel max-w-md space-y-4">
      <div>
        <label className="label" htmlFor="rate">{L("1 TL kaç USD?", "How many USD is 1 TL?")}</label>
        <input id="rate" name="rate" type="text" inputMode="decimal" defaultValue={currentRate} required className="auth-input" placeholder="0.024" />
        <p className="mt-2 text-xs text-[color:var(--muted)]">
          {L("PayPal ile ödeme yalnızca bu kur üzerinden hesaplanan USD tutarını görür — müşteriler her zaman TL fiyatı görür. Örnek: kur 0.024 ise 1.000 TL'lik bir sipariş PayPal'da 24,00 USD olarak tahsil edilir.", "PayPal only sees the USD amount worked out with this rate — customers always see the TL price. Example: at a rate of 0.024, a 1,000 TL order is charged as 24.00 USD on PayPal.")}
        </p>
      </div>
      {state.status === "error" ? <p className="text-sm font-semibold text-[color:var(--danger)]">{state.message}</p> : null}
      {state.status === "success" ? <p className="text-sm font-semibold text-[color:var(--success)]">{state.message}</p> : null}
      <button type="submit" disabled={pending} className="primary-button">{pending ? "Kaydediliyor…" : "Kuru Kaydet"}</button>
    </form>
  );
}
