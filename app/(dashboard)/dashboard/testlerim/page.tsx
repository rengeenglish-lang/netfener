import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, Lock, Plus, Trash2 } from "lucide-react";
import { getAuthContext } from "@/server/auth/context";
import { getActivePlan, getPlanAccess } from "@/server/services/plans.service";
import { listSavedTests } from "@/server/services/saved-tests.service";
import { resolveSavedTest, savedTestState } from "@/lib/saved-tests";
import { PLAN_NAMES, PLAN_NAMES_EN } from "@/lib/plans";
import { PRACTICE_PLANS_HREF } from "@/lib/practice-test-access";
import { addSavedTestFormAction, removeSavedTestFormAction } from "@/app/actions/saved-tests";
import { FreePassForm } from "@/components/saved-tests/FreePassForm";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return { title: t(locale, "Testlerim", "My Tests") };
}

const LIBRARIES = (en: boolean) => [
  { href: "/denemeler", label: en ? "YDS and YÖKDİL mocks" : "YDS ve YÖKDİL denemeleri" },
  { href: "/ielts/testler", label: en ? "IELTS tests" : "IELTS testleri" },
  { href: "/toefl/testler", label: en ? "TOEFL tests" : "TOEFL testleri" },
  { href: "/esol", label: en ? "ESOL (Cambridge) tests" : "ESOL (Cambridge) testleri" },
];

const dateTR = (d: Date, locale: "tr" | "en" = "tr") => d.toLocaleDateString(locale === "en" ? "en-GB" : "tr-TR", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Istanbul" });

export default async function SavedTestsPage({ searchParams }: { searchParams: Promise<{ ekle?: string }> }) {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const user = await getAuthContext();
  if (!user) return null;
  const [tests, access, plan] = await Promise.all([listSavedTests(user.id, locale), getPlanAccess(user), getActivePlan(user.id)]);
  const hasPlan = access.can("MOCK_EXAMS");
  // Arriving from "Ekle" after signing up: offer that test (adding happens only when the student confirms).
  const pendingRef = (await searchParams).ekle;
  const pending = pendingRef && !tests.some((t) => t.ref === pendingRef) ? resolveSavedTest(pendingRef, locale) : null;

  return (
    <div className="mx-auto w-full max-w-5xl space-y-8 px-4 py-10 sm:px-6">
      <header>
        <p className="eyebrow">Testlerim</p>
        <h1 className="page-title">{L("Eklediğin testler", "Tests you added")}</h1>
        <p className="page-copy">{locale === "en" ? <>The mocks and tests you <strong>added</strong> from the libraries are here. Free ones are open to everyone; the others open with your plan or a free pass code.</> : <>Kütüphanelerde <strong>Ekle</strong> dediğin denemeler ve testler burada. Ücretsiz olanlar herkese açık; diğerleri planınla ya da ücretsiz geçiş koduyla açılır.</>}</p>
      </header>

      {pending ? (
        <form action={addSavedTestFormAction} className="dashboard-panel flex flex-wrap items-center justify-between gap-4">
          <input type="hidden" name="ref" value={pending.ref} />
          <p className="font-bold text-[color:var(--foreground)]">{locale === "en" ? `Add ${pending.title} to My Tests?` : `${pending.title} testini Testlerim’e eklemek ister misin?`}</p>
          <button type="submit" className="primary-button"><Plus size={16} aria-hidden="true" /> {L("Testlerime ekle", "Add to my tests")}</button>
        </form>
      ) : null}

      <section className="dashboard-panel space-y-4" aria-labelledby="erisim">
        <h2 id="erisim" className="text-lg font-extrabold text-[color:var(--foreground)]">{L("Erişimin", "Your access")}</h2>
        {hasPlan && plan ? (
          <p className="flex items-center gap-2 text-sm font-semibold text-[color:var(--success)]">
            <CheckCircle2 size={18} aria-hidden="true" /> {locale === "en" ? `Your ${PLAN_NAMES_EN[plan.tier]} access is open until ${dateTR(plan.expiresAt, locale)}. All your tests are open.` : `${PLAN_NAMES[plan.tier]} erişimin ${dateTR(plan.expiresAt)} tarihine kadar açık. Tüm testlerin açılır.`}
          </p>
        ) : hasPlan ? (
          <p className="flex items-center gap-2 text-sm font-semibold text-[color:var(--success)]"><CheckCircle2 size={18} aria-hidden="true" /> {L("Hesabın tüm testleri açıyor.", "Your account opens every test.")}</p>
        ) : (
          <>
            <p className="text-sm text-[color:var(--muted)]">{L("Ücretsiz testler (her sınavın ilk denemesi, her IELTS ve TOEFL rafının ilk testi ve tüm Cambridge testleri) her zaman açık. Diğerleri için bir plan seç ya da ücretsiz geçiş kodunu kullan.", "Free tests (each exam's first mock, the first test on every IELTS and TOEFL shelf, and all Cambridge tests) are always open. For the others, choose a plan or use a free pass code.")}</p>
            <div className="flex flex-wrap gap-3">
              <Link href={PRACTICE_PLANS_HREF} className="secondary-button">{L("Planları gör", "See plans")}</Link>
            </div>
          </>
        )}
        <FreePassForm />
      </section>

      {tests.length ? (
        <ul className="grid gap-4 md:grid-cols-2">
          {tests.map((t) => {
            const state = savedTestState(t, hasPlan);
            return (
              <li key={t.ref} className="dashboard-panel flex flex-col gap-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="eyebrow">{t.shelf}</p>
                    <h3 className="mt-1 text-lg font-black text-[color:var(--foreground)]">{t.title}</h3>
                  </div>
                  <span className={`shrink-0 rounded-full px-3 py-1 text-xs font-bold ${state === "open" ? "bg-[color:var(--success-soft)] text-[color:var(--success)]" : "border border-[color:var(--border)] text-[color:var(--muted)]"}`}>
                    {!t.premium ? L("Ücretsiz", "Free") : state === "open" ? L("Planında", "In your plan") : L("Plan gerekli", "Plan needed")}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {state === "open" ? (
                    t.parts.map((part) => (
                      <Link key={part.href} href={part.href} className="primary-button !px-4 !py-1.5 text-sm">{t.parts.length > 1 ? part.label : L("Başla", "Start")}</Link>
                    ))
                  ) : (
                    <Link href={PRACTICE_PLANS_HREF} className="inline-flex items-center gap-1 rounded-full border border-[color:var(--border)] px-3 py-1.5 text-xs font-bold"><Lock size={13} aria-hidden="true" /> {L("Kilidi aç", "Unlock")}</Link>
                  )}
                  <form action={removeSavedTestFormAction} className="ml-auto">
                    <input type="hidden" name="ref" value={t.ref} />
                    <button type="submit" className="inline-flex items-center gap-1 text-xs font-bold text-[color:var(--muted)] hover:text-[color:var(--danger)]" aria-label={`${t.title}: ${L("Testlerimden çıkar", "Remove from my tests")}`}>
                      <Trash2 size={13} aria-hidden="true" /> {L("Çıkar", "Remove")}
                    </button>
                  </form>
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        <section className="dashboard-panel">
          <p className="page-copy">{locale === "en" ? <>You haven&apos;t added any tests yet. Go to a library and press <strong>Add</strong> next to a test you want.</> : <>Henüz test eklemedin. Bir kütüphaneye git ve istediğin testin yanındaki <strong>Ekle</strong> düğmesine bas.</>}</p>
        </section>
      )}

      <nav aria-label={L("Test kütüphaneleri", "Test libraries")} className="flex flex-wrap gap-2">
        {LIBRARIES(locale === "en").map((l) => (
          <Link key={l.href} href={l.href} className="rounded-full border border-[color:var(--border)] px-4 py-2 text-sm font-bold hover:border-[color:var(--accent)]">{l.label}</Link>
        ))}
      </nav>
    </div>
  );
}
