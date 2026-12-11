import type { Metadata } from "next";
import { getAuthContext } from "@/server/auth/context";
import { db } from "@/server/db";
import { listPublicActiveCoupons } from "@/server/services/coupons.service";
import { formatTRY } from "@/lib/pricing";
import { AccountHeader } from "@/components/dashboard/AccountHeader";
import { AccountTabs } from "@/components/dashboard/AccountTabs";
import { intlLocale, t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return { title: t(locale, "İndirimlerim", "My Discounts") };
}

export default async function DiscountsPage() {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const user = await getAuthContext();
  if (!user) return null;

  const [coupons, usedOrders] = await Promise.all([
    listPublicActiveCoupons(),
    db.order.findMany({
      where: { userId: user.id, couponCode: { not: null } },
      orderBy: { createdAt: "desc" },
      select: { id: true, couponCode: true, discountTotal: true, createdAt: true },
    }),
  ]);

  return (
    <div>
      <AccountHeader name={user.name} email={user.email} activeTabLabel={L("İndirimlerim", "My discounts")} />
      <AccountTabs active="İndirimlerim" />

      <section className="mt-8">
        <h2 className="section-title !text-lg">Aktif Kampanyalar</h2>
        {coupons.length ? (
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {coupons.map((coupon) => (
              <div key={coupon.id} className="dashboard-panel">
                <p className="text-2xl font-black text-[color:var(--accent-strong)]">
                  {coupon.type === "FREE_PASS" ? L(`${coupon.passDays} gün ücretsiz erişim`, `${coupon.passDays} days of free access`) : `${coupon.type === "PERCENT" ? `%${coupon.value}` : formatTRY(String(coupon.value))} ${L("İndirim", "off")}`}
                </p>
                {coupon.description ? <p className="mt-2 text-sm text-[color:var(--muted)]">{coupon.description}</p> : null}
                <div className="mt-3 rounded-xl border-2 border-dashed border-[color:var(--border-strong)] px-4 py-3 text-center font-mono text-lg font-extrabold tracking-wide">
                  {coupon.code}
                </div>
                {coupon.minOrderAmount ? (
                  <p className="mt-2 text-xs text-[color:var(--muted)]">{L("Min. sepet tutarı", "Min. cart total")}: {formatTRY(String(coupon.minOrderAmount))}</p>
                ) : null}
              </div>
            ))}
          </div>
        ) : (
          <p className="page-copy mt-4">{L("Şu anda aktif bir kampanya bulunmuyor.", "There are no active campaigns right now.")}</p>
        )}
      </section>

      <section className="mt-8">
        <h2 className="section-title !text-lg">{L("Kullandığın Kuponlar", "Coupons you used")}</h2>
        {usedOrders.length ? (
          <ul className="mt-4 divide-y divide-[color:var(--border)] rounded-2xl border border-[color:var(--border)]">
            {usedOrders.map((order) => (
              <li key={order.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
                <span className="font-mono text-sm font-bold">{order.couponCode}</span>
                <span className="text-sm text-[color:var(--muted)]">{order.createdAt.toLocaleDateString(intlLocale(locale))}</span>
                <span className="text-sm font-bold text-[color:var(--success)]">-{formatTRY(String(order.discountTotal))}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="page-copy mt-4">{L("Henüz bir kupon kullanmadınız.", "You haven't used a coupon yet.")}</p>
        )}
      </section>
    </div>
  );
}
