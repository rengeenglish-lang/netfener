import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, Lock, Plus, Trash2 } from "lucide-react";
import { getAuthContext } from "@/server/auth/context";
import { getActivePlan, getPlanAccess } from "@/server/services/plans.service";
import { listSavedTests } from "@/server/services/saved-tests.service";
import { resolveSavedTest, savedTestState } from "@/lib/saved-tests";
import { PLAN_NAMES } from "@/lib/plans";
import { PRACTICE_PLANS_HREF } from "@/lib/practice-test-access";
import { addSavedTestFormAction, removeSavedTestFormAction } from "@/app/actions/saved-tests";
import { FreePassForm } from "@/components/saved-tests/FreePassForm";

export const metadata: Metadata = { title: "Testlerim" };

const LIBRARIES = [
  { href: "/denemeler", label: "YDS ve YÖKDİL denemeleri" },
  { href: "/ielts/testler", label: "IELTS testleri" },
  { href: "/toefl/testler", label: "TOEFL testleri" },
  { href: "/esol", label: "ESOL (Cambridge) testleri" },
];

const dateTR = (d: Date) => d.toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Istanbul" });

export default async function SavedTestsPage({ searchParams }: { searchParams: Promise<{ ekle?: string }> }) {
  const user = await getAuthContext();
  if (!user) return null;
  const [tests, access, plan] = await Promise.all([listSavedTests(user.id), getPlanAccess(user), getActivePlan(user.id)]);
  const hasPlan = access.can("MOCK_EXAMS");
  // Arriving from "Ekle" after signing up: offer that test (adding happens only when the student confirms).
  const pendingRef = (await searchParams).ekle;
  const pending = pendingRef && !tests.some((t) => t.ref === pendingRef) ? resolveSavedTest(pendingRef) : null;

  return (
    <div className="mx-auto w-full max-w-5xl space-y-8 px-4 py-10 sm:px-6">
      <header>
        <p className="eyebrow">Testlerim</p>
        <h1 className="page-title">Eklediğin testler</h1>
        <p className="page-copy">Kütüphanelerde <strong>Ekle</strong> dediğin denemeler ve testler burada. Ücretsiz olanlar herkese açık; diğerleri planınla ya da ücretsiz geçiş koduyla açılır.</p>
      </header>

      {pending ? (
        <form action={addSavedTestFormAction} className="dashboard-panel flex flex-wrap items-center justify-between gap-4">
          <input type="hidden" name="ref" value={pending.ref} />
          <p className="font-bold text-[color:var(--foreground)]">{pending.title} testini Testlerim’e eklemek ister misin?</p>
          <button type="submit" className="primary-button"><Plus size={16} aria-hidden="true" /> Testlerime ekle</button>
        </form>
      ) : null}

      <section className="dashboard-panel space-y-4" aria-labelledby="erisim">
        <h2 id="erisim" className="text-lg font-extrabold text-[color:var(--foreground)]">Erişimin</h2>
        {hasPlan && plan ? (
          <p className="flex items-center gap-2 text-sm font-semibold text-[color:var(--success)]">
            <CheckCircle2 size={18} aria-hidden="true" /> {PLAN_NAMES[plan.tier]} erişimin {dateTR(plan.expiresAt)} tarihine kadar açık. Tüm testlerin açılır.
          </p>
        ) : hasPlan ? (
          <p className="flex items-center gap-2 text-sm font-semibold text-[color:var(--success)]"><CheckCircle2 size={18} aria-hidden="true" /> Hesabın tüm testleri açıyor.</p>
        ) : (
          <>
            <p className="text-sm text-[color:var(--muted)]">Ücretsiz testler (her sınavın ilk denemesi, her IELTS ve TOEFL rafının ilk testi ve tüm Cambridge testleri) her zaman açık. Diğerleri için bir plan seç ya da ücretsiz geçiş kodunu kullan.</p>
            <div className="flex flex-wrap gap-3">
              <Link href={PRACTICE_PLANS_HREF} className="secondary-button">Planları gör</Link>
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
                    {!t.premium ? "Ücretsiz" : state === "open" ? "Planında" : "Plan gerekli"}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {state === "open" ? (
                    t.parts.map((part) => (
                      <Link key={part.href} href={part.href} className="primary-button !px-4 !py-1.5 text-sm">{t.parts.length > 1 ? part.label : "Başla"}</Link>
                    ))
                  ) : (
                    <Link href={PRACTICE_PLANS_HREF} className="inline-flex items-center gap-1 rounded-full border border-[color:var(--border)] px-3 py-1.5 text-xs font-bold"><Lock size={13} aria-hidden="true" /> Kilidi aç</Link>
                  )}
                  <form action={removeSavedTestFormAction} className="ml-auto">
                    <input type="hidden" name="ref" value={t.ref} />
                    <button type="submit" className="inline-flex items-center gap-1 text-xs font-bold text-[color:var(--muted)] hover:text-[color:var(--danger)]" aria-label={`${t.title}: Testlerimden çıkar`}>
                      <Trash2 size={13} aria-hidden="true" /> Çıkar
                    </button>
                  </form>
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        <section className="dashboard-panel">
          <p className="page-copy">Henüz test eklemedin. Bir kütüphaneye git ve istediğin testin yanındaki <strong>Ekle</strong> düğmesine bas.</p>
        </section>
      )}

      <nav aria-label="Test kütüphaneleri" className="flex flex-wrap gap-2">
        {LIBRARIES.map((l) => (
          <Link key={l.href} href={l.href} className="rounded-full border border-[color:var(--border)] px-4 py-2 text-sm font-bold hover:border-[color:var(--accent)]">{l.label}</Link>
        ))}
      </nav>
    </div>
  );
}
