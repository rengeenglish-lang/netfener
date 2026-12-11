"use client";

import { useActionState, useState } from "react";
import type { AdminFormState } from "@/app/actions/admin-testimonials";
import { t } from "@/lib/i18n";
import { useLocale } from "@/components/i18n/LocaleProvider";

const initialState: AdminFormState = { status: "idle" };

type Coupon = {
  code: string; type: "PERCENT" | "FIXED" | "FREE_PASS"; value: unknown; description: string | null;
  isActive: boolean; isPublic: boolean; minOrderAmount: unknown; maxRedemptions: number | null;
  expiresAt: Date | null; passDays?: number | null; passTier?: string | null;
} | null;

export function CouponForm({
  coupon,
  action,
}: {
  coupon: Coupon;
  action: (state: AdminFormState, formData: FormData) => Promise<AdminFormState>;
}) {
  const locale = useLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const [state, formAction, pending] = useActionState(action, initialState);
  const [type, setType] = useState(coupon?.type ?? "PERCENT");
  const pass = type === "FREE_PASS";

  return (
    <form action={formAction} className="panel space-y-5">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="code">{L("Kupon Kodu", "Coupon code")}</label>
          <input id="code" name="code" required defaultValue={coupon?.code} placeholder="PASS25" className="auth-input uppercase" />
        </div>
        <div>
          <label className="label" htmlFor="description">{L("Açıklama (opsiyonel)", "Description (optional)")}</label>
          <input id="description" name="description" defaultValue={coupon?.description ?? ""} className="auth-input" />
        </div>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div>
          <label className="label" htmlFor="type">{L("Tip", "Type")}</label>
          <select id="type" name="type" value={type} onChange={(e) => setType(e.target.value as typeof type)} className="auth-input">
            <option value="PERCENT">{L("Yüzde (%)", "Percent (%)")}</option>
            <option value="FIXED">{L("Sabit Tutar (TL)", "Fixed amount (TL)")}</option>
            <option value="FREE_PASS">{L("Ücretsiz geçiş (gün)", "Free pass (days)")}</option>
          </select>
        </div>
        {pass ? (
          <>
            <input type="hidden" name="value" value="0" />
            <div>
              <label className="label" htmlFor="passDays">{L("Kaç gün erişim?", "How many days of access?")}</label>
              <input id="passDays" name="passDays" type="number" min={1} max={366} required defaultValue={coupon?.passDays ?? 7} className="auth-input" />
            </div>
            <div>
              <label className="label" htmlFor="passTier">{L("Hangi plan kadar erişim?", "Access equal to which plan?")}</label>
              <select id="passTier" name="passTier" defaultValue={coupon?.passTier ?? "CIRAK"} className="auth-input">
                <option value="BASLANGIC">{L("Başlangıç (10 deneme)", "Starter (10 mocks)")}</option>
                <option value="CIRAK">{L("Pro (sınırsız deneme)", "Pro (unlimited mocks)")}</option>
                <option value="UZMAN">Premium</option>
              </select>
            </div>
          </>
        ) : (
          <>
            <div>
              <label className="label" htmlFor="value">{L("Değer", "Value")}</label>
              <input id="value" name="value" type="number" step="0.01" required defaultValue={coupon ? String(coupon.value) : ""} className="auth-input" />
            </div>
            <div>
              <label className="label" htmlFor="minOrderAmount">{L("Min. Sepet Tutarı (opsiyonel)", "Min. cart total (optional)")}</label>
              <input id="minOrderAmount" name="minOrderAmount" type="number" step="0.01" defaultValue={coupon?.minOrderAmount ? String(coupon.minOrderAmount) : ""} className="auth-input" />
            </div>
          </>
        )}
      </div>
      {pass ? (
        <p className="text-sm text-[color:var(--muted)]">
          {locale === "en" ? <>The student enters this code on the <strong>My Tests</strong> page; every premium mock and IELTS/TOEFL test opens for the days you choose. Each account can use a code once; it doesn&apos;t work as a cart discount.</> : <>Öğrenci bu kodu <strong>Testlerim</strong> sayfasında girer; seçtiğin gün kadar tüm premium denemeler ve IELTS/TOEFL testleri açılır. Her hesap bir kodu bir kez kullanabilir; sepette indirim olarak çalışmaz.</>}
        </p>
      ) : null}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="maxRedemptions">{L("Maksimum Kullanım (opsiyonel)", "Maximum uses (optional)")}</label>
          <input id="maxRedemptions" name="maxRedemptions" type="number" defaultValue={coupon?.maxRedemptions ?? ""} className="auth-input" />
        </div>
        <div>
          <label className="label" htmlFor="expiresAt">{L("Son Kullanım Tarihi (opsiyonel)", "Expiry date (optional)")}</label>
          <input id="expiresAt" name="expiresAt" type="date" defaultValue={coupon?.expiresAt ? new Date(coupon.expiresAt).toISOString().slice(0, 10) : ""} className="auth-input" />
        </div>
      </div>
      <div className="flex flex-wrap gap-6">
        <label className="flex items-center gap-2 text-sm font-semibold text-[color:var(--foreground)]">
          <input type="checkbox" name="isActive" defaultChecked={coupon?.isActive ?? true} className="size-4" /> {L("Aktif", "Active")}
        </label>
        <label className="flex items-center gap-2 text-sm font-semibold text-[color:var(--foreground)]">
          <input type="checkbox" name="isPublic" defaultChecked={coupon?.isPublic ?? false} className="size-4" /> {L("Kampanyalar sayfasında göster", "Show on the campaigns page")}
        </label>
      </div>
      {state.status === "error" ? <p className="text-sm font-semibold text-[color:var(--danger)]">{state.message}</p> : null}
      <button type="submit" disabled={pending} className="primary-button">{pending ? L("Kaydediliyor…", "Saving…") : L("Kaydet", "Save")}</button>
    </form>
  );
}
