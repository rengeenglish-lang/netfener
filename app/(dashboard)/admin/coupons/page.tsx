import Link from "next/link";
import type { Metadata } from "next";
import { listCouponsForAdmin } from "@/server/services/coupons.service";
import { deleteCouponAction } from "@/app/actions/admin-coupons";
import { formatTRY } from "@/lib/pricing";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return { title: t(locale, "Kuponlar", "Coupons") };
}

export default async function AdminCouponsPage() {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const coupons = await listCouponsForAdmin();

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="eyebrow">{L("Yönetim", "Admin")}</p>
          <h1 className="page-title">{L("Kuponlar", "Coupons")}</h1>
        </div>
        <Link href="/admin/coupons/new" className="primary-button">{L("Yeni Kupon", "New coupon")}</Link>
      </div>
      <div className="dashboard-panel mt-8 overflow-x-auto">
        <table className="dashboard-table">
          <thead>
            <tr><th>{L("Kod", "Code")}</th><th>{L("İndirim", "Discount")}</th><th>{L("Kullanım", "Uses")}</th><th>{L("Durum", "Status")}</th><th></th></tr>
          </thead>
          <tbody>
            {coupons.map((coupon) => (
              <tr key={coupon.id}>
                <td className="font-mono font-bold text-[color:var(--foreground)]">{coupon.code}</td>
                <td>{coupon.type === "FREE_PASS" ? L(`${coupon.passDays} gün ücretsiz geçiş`, `${coupon.passDays}-day free pass`) : coupon.type === "PERCENT" ? `%${coupon.value}` : formatTRY(String(coupon.value))}</td>
                <td>{coupon.redemptionCount}{coupon.maxRedemptions ? ` / ${coupon.maxRedemptions}` : ""}</td>
                <td>{coupon.isActive ? L("Aktif", "Active") : L("Pasif", "Inactive")}{coupon.isPublic ? L(" · Kampanyalarda", " · In campaigns") : ""}</td>
                <td className="whitespace-nowrap">
                  <Link href={`/admin/coupons/${coupon.id}`} className="ghost-button">{L("Düzenle", "Edit")}</Link>
                  <form action={async () => { "use server"; await deleteCouponAction(coupon.id); }} className="inline">
                    <button type="submit" className="ghost-button text-[color:var(--danger)]">{L("Sil", "Delete")}</button>
                  </form>
                </td>
              </tr>
            ))}
            {coupons.length === 0 ? (
              <tr><td colSpan={5} className="py-8 text-center text-slate-400">{L("Henüz kupon eklenmedi.", "No coupons added yet.")}</td></tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
