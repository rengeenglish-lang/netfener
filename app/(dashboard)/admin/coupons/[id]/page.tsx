import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getCoupon } from "@/server/services/coupons.service";
import { updateCouponAction } from "@/app/actions/admin-coupons";
import { CouponForm } from "@/components/admin/CouponForm";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return { title: t(locale, "Kuponu Düzenle", "Edit Coupon") };
}

type Props = { params: Promise<{ id: string }> };

export default async function EditCouponPage({ params }: Props) {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const { id } = await params;
  const coupon = await getCoupon(id);
  if (!coupon) notFound();

  return (
    <div>
      <p className="eyebrow">{L("Yönetim", "Admin")}</p>
      <h1 className="page-title">{L("Kuponu Düzenle", "Edit coupon")}</h1>
      <div className="mt-8 max-w-2xl">
        <CouponForm coupon={coupon} action={updateCouponAction.bind(null, id)} />
      </div>
    </div>
  );
}
