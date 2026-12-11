import type { Metadata } from "next";
import { Gift } from "lucide-react";
import { getAuthContext } from "@/server/auth/context";
import { REFERRAL_PERCENT, referralOverview } from "@/server/services/referrals.service";
import { InviteShare } from "@/components/referrals/InviteShare";
import { intlLocale, t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return { title: t(locale, "Arkadaşını Davet Et", "Invite a Friend") };
}

export default async function InvitePage() {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const user = await getAuthContext();
  if (!user) return null;
  const { url, invited, rewarded, coupons } = await referralOverview(user.id);
  const now = new Date();
  const usable = coupons.filter((c) => c.isActive && c.redemptionCount < (c.maxRedemptions ?? 1) && (!c.expiresAt || c.expiresAt > now));
  const date = (d: Date) => d.toLocaleDateString(intlLocale(locale), { timeZone: "Europe/Istanbul", day: "numeric", month: "long", year: "numeric" });

  return (
    <div className="mx-auto w-full max-w-3xl space-y-8 px-4 py-10 sm:px-6">
      <div className="flex items-start gap-4">
        <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-emerald-100 text-emerald-700"><Gift size={28} aria-hidden="true" /></span>
        <div>
          <p className="eyebrow">{L("Davet programı", "Referral programme")}</p>
          <h1 className="page-title">{locale === "en" ? <>Invite a friend and you both get {REFERRAL_PERCENT}% off</> : <>Arkadaşını davet et, ikiniz de %{REFERRAL_PERCENT} indirim kazanın</>}</h1>
          <p className="page-copy">
            {locale === "en" ? <>When your friend joins with your link, they get a {REFERRAL_PERCENT}% coupon for their first order. When they place it, you get a {REFERRAL_PERCENT}% coupon too. Coupons are personal, single-use and valid for 90 days.</> : <>Arkadaşın bağlantınla üye olduğunda ilk siparişi için %{REFERRAL_PERCENT} indirim kuponu kazanır. İlk siparişini verdiğinde sen de %{REFERRAL_PERCENT} indirim kuponu kazanırsın. Kuponlar kişiseldir, bir kez kullanılır ve 90 gün geçerlidir.</>}
          </p>
        </div>
      </div>

      <section className="dashboard-panel space-y-3">
        <h2 className="font-extrabold">{L("Davet bağlantın", "Your invite link")}</h2>
        <InviteShare url={url} percent={REFERRAL_PERCENT} />
      </section>

      <section className="grid gap-4 sm:grid-cols-2">
        <div className="dashboard-panel"><p className="text-3xl font-black">{invited}</p><p className="text-sm text-[color:var(--muted)]">{L("bağlantınla üye olan arkadaş", "friends who joined with your link")}</p></div>
        <div className="dashboard-panel"><p className="text-3xl font-black">{rewarded}</p><p className="text-sm text-[color:var(--muted)]">{L("ilk siparişini veren (sana kupon kazandıran)", "placed their first order (earned you a coupon)")}</p></div>
      </section>

      <section className="space-y-3">
        <h2 className="section-title !text-lg">{L("Kişisel kuponların", "Your personal coupons")}</h2>
        {usable.length ? (
          <ul className="space-y-2">
            {usable.map((c) => (
              <li key={c.id} className="dashboard-panel flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-mono text-lg font-black tracking-wider">{c.code}</p>
                  <p className="text-xs text-[color:var(--muted)]">{c.description} · %{Number(c.value)} indirim{c.expiresAt ? ` · ${date(c.expiresAt)} tarihine kadar` : ""}</p>
                </div>
                <p className="text-xs text-[color:var(--muted)]">{L("Sepette “Kupon kodu” alanına yaz.", "Enter it in the “Coupon code” field in your cart.")}</p>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-[color:var(--muted)]">{L("Şu anda kullanılabilir kuponun yok. Davet ettiğin bir arkadaşın ilk siparişini verdiğinde kuponun burada görünür.", "You have no coupons to use right now. When a friend you invited places their first order, your coupon appears here.")}</p>
        )}
      </section>
    </div>
  );
}
