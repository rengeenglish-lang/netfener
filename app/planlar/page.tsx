import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/ui/PageHero";
import { PlanCards } from "@/components/plans/PlanCards";
import { getAuthContext } from "@/server/auth/context";
import { getActivePlan, getFamilyPlan, listPlanProducts } from "@/server/services/plans.service";
import { hasChosenPlan } from "@/server/services/plan-choice.service";
import { favoriteProductIds } from "@/server/services/favorites.service";

export const metadata: Metadata = {
  title: "Planlar",
  description: "Ücretsiz plan ömür boyu; Pro, Premium ve kişi başı Family / Friends aylık planlarıyla deneme sınavlarına, konu anlatımlarına, pratik sorulara ve canlı derslere erişin.",
};

export default async function PlansPage({ searchParams }: { searchParams: Promise<{ sec?: string }> }) {
  const user = await getAuthContext();
  const { sec } = await searchParams;
  const [products, plan, family, favoriteIds] = await Promise.all([listPlanProducts(), user ? getActivePlan(user.id) : null, user ? getFamilyPlan(user.id) : null, favoriteProductIds(user?.id)]);
  const chosen = user ? await hasChosenPlan(user) : false;
  const free = !user ? "guest" : !chosen ? "choose" : !plan && !family ? "current" : "hidden";
  return (
    <main className="inner-page mx-auto w-full max-w-[1320px] px-4 py-14 sm:px-6 lg:px-8">
      {user && !chosen ? (
        <p role="status" className={`mb-6 rounded-2xl border p-4 text-sm font-semibold ${sec ? "border-amber-300 bg-amber-50 text-amber-900" : "border-[color:var(--border)]"}`}>
          Sınavını panele eklemek ve çalışmaya başlamak için bir plan seç. Ücretsiz plan da olur: ömür boyu ücretsiz, istediğin zaman yükseltebilirsin.
        </p>
      ) : null}
      <PageHero>
        <p className="eyebrow">PLANLAR</p>
        <h1 className="page-title">Hedefine uygun planı seç.</h1>
        <p className="page-copy">
          Deneme sınavları, konu anlatımları, pratik sorular ve canlı dersler — ihtiyacın kadarını seç, istediğin zaman yükselt.
        </p>
      </PageHero>
      <nav aria-label="Planlar" className="mt-8 flex flex-wrap gap-2 text-sm font-bold">
        {[["#ucretsiz", "Ücretsiz"], ["#pro", "Pro"], ["#premium", "Premium"], ["#aile", "Family / Friends · kişi başı"]].map(([href, label]) => (
          <a key={href} href={href} className={`rounded-full border px-4 py-2 ${href === "#aile" ? "border-amber-400 bg-amber-50 text-amber-900" : "border-[color:var(--border)] bg-[color:var(--surface)]"}`}>{label}</a>
        ))}
      </nav>
      <div className="mt-6">
        <PlanCards products={products} currentTier={plan?.tier ?? null} currentExpiresAt={plan?.expiresAt} favoriteIds={favoriteIds} free={free} familyActiveUntil={family?.expiresAt} />
      </div>
      <p className="mt-8 text-center text-sm text-[color:var(--muted)]">
        Ödemenin onayından itibaren Pro, Premium ve Family / Friends planlarında 14 gün içinde iade talep edebilirsin. Plan kapsamındaki tüm içerikler yalnızca planın iade koşullarına tabidir. Koşulları karşılayan iadeler başvurunun bize ulaştığı tarihten itibaren en geç 7 takvim günü içinde yapılır. Yasal hakların saklıdır. Ayrıntılar için{" "}
        <Link href="/legal/iade-politikasi" className="font-bold underline">İade Politikası</Link>.
      </p>
    </main>
  );
}
