import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/ui/PageHero";
import { WheelButton } from "@/components/promo/WheelButton";
import { PlanCards } from "@/components/plans/PlanCards";
import { getAuthContext } from "@/server/auth/context";
import { getActivePlan, getFamilyPlan, listPlanProducts } from "@/server/services/plans.service";
import { hasChosenPlan } from "@/server/services/plan-choice.service";
import { favoriteProductIds } from "@/server/services/favorites.service";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return {
  title: t(locale, "Planlar", "Plans"),
  description: t(locale, "Ücretsiz plan ömür boyu; Pro, Premium ve kişi başı Gold aylık planlarıyla deneme sınavlarına, konu anlatımlarına, pratik sorulara ve canlı derslere erişin.", "The free plan is for life; Pro, Premium and per-person Gold monthly plans give you mock exams, lessons, practice questions and live lessons."),
};
}

export default async function PlansPage({ searchParams }: { searchParams: Promise<{ sec?: string; cark?: string }> }) {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const user = await getAuthContext();
  const { sec, cark } = await searchParams;
  const [products, plan, family, favoriteIds] = await Promise.all([listPlanProducts(), user ? getActivePlan(user.id) : null, user ? getFamilyPlan(user.id) : null, favoriteProductIds(user?.id)]);
  const chosen = user ? await hasChosenPlan(user) : false;
  const free = !user ? "guest" : !chosen ? "choose" : !plan && !family ? "current" : "hidden";
  return (
    <main className="inner-page mx-auto w-full max-w-[1320px] px-4 py-14 sm:px-6 lg:px-8">
      {user && !chosen ? (
        <p role="status" className={`mb-6 rounded-2xl border p-4 text-sm font-semibold ${sec ? "border-amber-300 bg-amber-50 text-amber-900" : "border-[color:var(--border)]"}`}>
          {L("Sınavını panele eklemek ve çalışmaya başlamak için bir plan seç. Ücretsiz plan da olur: ömür boyu ücretsiz, istediğin zaman yükseltebilirsin.", "Choose a plan to add your exam to your dashboard and start studying. The free plan works too: free for life, upgrade whenever you like.")}
        </p>
      ) : null}
      <PageHero>
        <p className="eyebrow">PLANLAR</p>
        <h1 className="page-title">{L("Hedefine uygun planı seç.", "Choose the plan that fits your goal.")}</h1>
        <p className="page-copy">
          {L("Deneme sınavları, konu anlatımları, pratik sorular ve canlı dersler — ihtiyacın kadarını seç, istediğin zaman yükselt.", "Mock exams, lessons, practice questions and live lessons — choose as much as you need and upgrade whenever you like.")}
        </p>
        {cark === "1" ? <p role="status" className="mt-4 rounded-xl bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-900">{L("Çark indirimin sepetine eklendi; bir plan seç, indirim ödeme adımında düşülür.", "Your wheel discount is in your cart; pick a plan and it comes off at checkout.")}</p> : null}
        <div className="mt-4"><WheelButton /></div>
      </PageHero>
      <nav aria-label={L("Planlar", "Plans")} className="mt-8 flex flex-wrap gap-2 text-sm font-bold">
        {[["#ucretsiz", L("Ücretsiz", "Free")], ["#pro", "Pro"], ["#premium", "Premium"], ["#aile", L("Gold · aile ve arkadaşlar", "Gold · family and friends")]].map(([href, label]) => (
          <a key={href} href={href} className={`rounded-full border px-4 py-2 ${href === "#aile" ? "border-amber-400 bg-amber-50 text-amber-900" : "border-[color:var(--border)] bg-[color:var(--surface)]"}`}>{label}</a>
        ))}
      </nav>
      <div className="mt-6">
        <PlanCards products={products} currentTier={plan?.tier ?? null} currentExpiresAt={plan?.expiresAt} favoriteIds={favoriteIds} free={free} familyActiveUntil={family?.expiresAt} />
      </div>
      <p className="mt-8 text-center text-sm text-[color:var(--muted)]">
        {locale === "en" ? <>You can ask for a refund within 14 days of payment approval on the Pro, Premium and Gold plans. All content in a plan is covered only by the plan’s refund terms. Refunds that meet the terms are made within 7 calendar days of receiving the request at the latest. Your legal rights are reserved. For details see the{" "}<Link href="/legal/iade-politikasi" className="font-bold underline">Refund Policy</Link> (in Turkish).</> : <>Ödemenin onayından itibaren Pro, Premium ve Gold planlarında 14 gün içinde iade talep edebilirsin. Plan kapsamındaki tüm içerikler yalnızca planın iade koşullarına tabidir. Koşulları karşılayan iadeler başvurunun bize ulaştığı tarihten itibaren en geç 7 takvim günü içinde yapılır. Yasal hakların saklıdır. Ayrıntılar için{" "}<Link href="/legal/iade-politikasi" className="font-bold underline">İade Politikası</Link>.</>}
      </p>
    </main>
  );
}
