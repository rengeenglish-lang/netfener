import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Plus } from "lucide-react";
import { PageHero } from "@/components/ui/PageHero";
import { ApPracticeNotice, ApTrademarkNotice, FlashMessage } from "@/components/ap/ApNotice";
import { addApExamAction } from "@/app/actions/ap";
import { AP_HOME } from "@/lib/ap";
import { getAuthContext } from "@/server/auth/context";
import { listSubjects, myApSubjectIds } from "@/server/services/ap.service";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return {
  title: t(locale, "College Board AP sınavları", "College Board AP Exams"),
  description: t(locale, "Her College Board AP sınavı için öğretmen tarafından değerlendirilen süreli Netfener denemeleriyle çalışın. Sınav aracını ve raporlarınızı açmak için AP sınavlarınızı ekleyin.", "Practice for every College Board AP exam with timed Netfener mocks, marked by a teacher. Add your AP exams to open the exam tool and your reports."),
  alternates: { canonical: "/ap" },
};
}

/**
 * College Board AP Exams: one card per AP exam, grouped. Students and teachers Add an exam; that
 * opens the exam tool and their reports (students: their AP dashboard; teachers: their AP area).
 * Guests may look; Add asks them to sign up.
 */
export default async function ApCatalogPage({ searchParams }: { searchParams: Promise<{ hata?: string }> }) {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const { hata } = await searchParams;
  const user = await getAuthContext();
  const [subjects, mine] = await Promise.all([listSubjects(), user ? myApSubjectIds(user.id) : Promise.resolve([] as string[])]);
  const home = !user || user.role === "STUDENT" ? AP_HOME : "/admin/ap";
  const groups = [...new Set(subjects.map((s) => s.category || "Other"))];
  return (
    <main lang={locale} className="inner-page mx-auto w-full max-w-[1320px] px-4 py-14 sm:px-6 lg:px-8">
      <PageHero>
        <p className="eyebrow">College Board</p>
        <h1 className="page-title">{L("College Board AP sınavları", "College Board AP Exams")}</h1>
        <p className="page-copy">
          {locale === "tr" ? (
            <>Hazırlandığınız ya da öğrettiğiniz AP sınavlarını <strong>ekleyin</strong>. Öğrenciler sınav aracında süreli deneme sınavları ve puan raporları alır; öğretmenler deneme yazar, değerlendirir ve öğrencilerinin raporlarını görür. AP için Netfener planına gerek yoktur.</>
          ) : (
            <><strong>Add</strong> the AP exams you are preparing for, or teaching. Students get timed practice mocks in the exam tool and their score reports; teachers write and mark mocks and see their students&rsquo; reports. You do not need a Netfener plan for AP.</>
          )}
        </p>
        <ApPracticeNotice className="mt-3" />
      </PageHero>
      <div className="mt-6"><FlashMessage error={hata} /></div>
      {mine.length ? (
        <p className="mt-6 text-sm">
          {L(`${mine.length} AP sınavı eklediniz.`, `You have added ${mine.length} AP exam${mine.length === 1 ? "" : "s"}.`)} <Link href={home} className="font-bold underline">{user?.role === "STUDENT" ? L("AP panelimi aç", "Open my AP dashboard") : L("AP alanımı aç", "Open my AP area")}</Link>
        </p>
      ) : null}
      {groups.map((group) => (
        <section key={group} className="mt-10" aria-labelledby={`g-${group}`}>
          <h2 id={`g-${group}`} className="text-xl font-black text-[color:var(--foreground)]">{group === "Other" ? L("Diğer", "Other") : group}</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {subjects
              .filter((s) => (s.category || "Other") === group)
              .map((s) => {
                const added = mine.includes(s.id);
                return (
                  <article key={s.id} className="flex flex-col rounded-3xl border-2 border-[color:var(--border)] bg-[color:var(--surface)] p-6">
                    <span className="w-fit rounded-xl bg-slate-100 px-3 py-1 text-sm font-black text-slate-800">AP</span>
                    <h3 className="mt-3 text-lg font-black text-[color:var(--foreground)]">{s.name}</h3>
                    <p className="mt-1 flex-1 text-sm text-[color:var(--muted)]">{s.isMath ? L("Ekranda hesap makinesiyle süreli bölümler", "Timed sections with an on-screen calculator") : L("Süreli bölümler ve yazılı cevaplar", "Timed sections and written answers")}</p>
                    <div className="mt-5">
                      {added ? (
                        <Link href={home} className="primary-button inline-flex items-center gap-1.5">{L("Eklendi · Aç", "Added · Open")} <ArrowRight size={16} aria-hidden="true" /></Link>
                      ) : (
                        <form action={addApExamAction.bind(null, s.id)}>
                          <button type="submit" className="primary-button inline-flex items-center gap-1.5" aria-label={L(`${s.name} ekle`, `Add ${s.name}`)}><Plus size={16} aria-hidden="true" /> {L("Ekle", "Add")}</button>
                        </form>
                      )}
                    </div>
                  </article>
                );
              })}
          </div>
        </section>
      ))}
      <ApTrademarkNotice className="mt-12" />
    </main>
  );
}
