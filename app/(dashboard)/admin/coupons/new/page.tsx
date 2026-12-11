import type { Metadata } from "next";
import { createCouponAction } from "@/app/actions/admin-coupons";
import { CouponForm } from "@/components/admin/CouponForm";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return { title: t(locale, "Yeni Kupon", "New Coupon") };
}

export default async function NewCouponPage() {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  return (
    <div>
      <p className="eyebrow">{L("Yönetim", "Admin")}</p>
      <h1 className="page-title">{L("Yeni Kupon", "New coupon")}</h1>
      <div className="mt-8 max-w-2xl">
        <CouponForm coupon={null} action={createCouponAction} />
      </div>
    </div>
  );
}
