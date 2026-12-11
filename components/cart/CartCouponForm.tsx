"use client";

import { useActionState } from "react";
import { applyCartCouponAction, removeCartCouponAction, type CouponFormState } from "@/app/actions/cart";
import { t } from "@/lib/i18n";
import { useLocale } from "@/components/i18n/LocaleProvider";

export function CartCouponForm({ appliedCode }: { appliedCode: string | null }) {
  const locale = useLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const [state, action, pending] = useActionState(applyCartCouponAction, { status: "idle" } as CouponFormState);
  if (appliedCode) {
    return (
      <form action={removeCartCouponAction} className="flex flex-wrap items-center justify-between gap-2 text-sm">
        <span>Kupon: <strong className="uppercase">{appliedCode}</strong></span>
        <button type="submit" className="ghost-button text-xs">{L("Kuponu kaldır", "Remove coupon")}</button>
      </form>
    );
  }
  return (
    <form action={action} className="space-y-2">
      <label className="label" htmlFor="cartCoupon">{L("Kupon kodun var mı?", "Have a coupon code?")}</label>
      <div className="flex gap-2">
        <input id="cartCoupon" name="couponCode" placeholder="PASS25" className="auth-input !mt-0 uppercase" />
        <button type="submit" disabled={pending} className="secondary-button shrink-0">{pending ? "…" : L("Uygula", "Apply")}</button>
      </div>
      {state.status === "error" ? <p role="alert" className="text-sm font-semibold text-[color:var(--danger)]">{state.message}</p> : null}
    </form>
  );
}
