import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PageHero } from "@/components/ui/PageHero";
import { ExamAddButton } from "@/components/exams/ExamAddButton";
import { EXAM_CARDS } from "@/lib/exam-picks";
import { slugForCode, type InterestCode } from "@/lib/exam-interests";
import { subsiteHref } from "@/lib/exam-subsite";
import { KIDS_HOME } from "@/lib/kids";
import { AP_HOME } from "@/lib/ap";
import { getAuthContext } from "@/server/auth/context";
import { examLimit, myExamKeys } from "@/server/services/exam-picks.service";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return {
    title: t(locale, "İngilizce Sınavlar", "English Exams"),
    description: t(locale, "IELTS, TOEFL, YDS, YÖKDİL ve ESOL (Cambridge English): sınavını ekle, kendi panelinde çalışmaya başla.", "IELTS, TOEFL, YDS, YÖKDİL and ESOL (Cambridge English): add your exam and start studying in your own dashboard."),
    alternates: { canonical: "/exams" },
  };
}

export default async function ExamsIndexPage() {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const user = await getAuthContext();
  // The AP card opens the student's AP dashboard (sign-in first for visitors); teachers and admins their AP area.
  const apHref = user && user.role !== "STUDENT" ? "/admin/ap" : AP_HOME;
  const [mine, limit] = user ? await Promise.all([myExamKeys(user.id), examLimit(user)]) : [[] as string[], 1];
  return (
    <main className="inner-page mx-auto w-full max-w-[1320px] px-4 py-14 sm:px-6 lg:px-8">
      <PageHero>
        <p className="eyebrow">{L("Sınavlar", "Exams")}</p>
        <h1 className="page-title">{L("Hangi sınava hazırlanıyorsun?", "Which exam are you preparing for?")}</h1>
        <p className="page-copy">
          {locale === "en" ? <><strong>Add</strong> your exam and your dashboard opens for it straight away. {limit > 1 ? "With Gold you can add more than one exam." : "Without Gold you add one exam; with Gold you can add more than one."}</> : <>Sınavını <strong>Ekle</strong>; panelin o sınav için hemen açılır. {limit > 1 ? "Gold ile birden fazla sınav ekleyebilirsin." : "Gold olmadan bir sınav eklenir; Gold ile birden fazla sınav ekleyebilirsin."}</>}
        </p>
      </PageHero>
      <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {EXAM_CARDS.map((card) => {
          const added = mine.includes(card.key);
          return (
            <article key={card.key} className="flex flex-col rounded-3xl border-2 bg-[color:var(--surface)] p-6" style={{ borderColor: `${card.colour}55` }}>
              <span className="flex h-12 w-fit items-center rounded-2xl px-4 text-lg font-black" style={{ background: card.soft, color: card.colour }}>{card.key === "ESOL" ? "ESOL" : card.name.split(" ")[0]}</span>
              <h2 className="mt-4 text-xl font-black text-[color:var(--foreground)]">{L(card.name, card.nameEn)}</h2>
              <p className="mt-2 flex-1 text-sm leading-6 text-[color:var(--muted)]">{L(card.copy, card.copyEn)}</p>
              <div className="mt-5">
                {card.key === "ESOL" ? (
                  // ESOL is added one level at a time (Starters … B1 Preliminary).
                  added ? (
                    <Link href={KIDS_HOME} className="inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-sm font-black text-white" style={{ background: card.colour }}>{L("Eklendi · Aç", "Added · Open")} <ArrowRight size={16} aria-hidden="true" /></Link>
                  ) : (
                    <Link href="/esol" className="inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-sm font-black text-white" style={{ background: card.colour }}>{L("Ekle · seviye seç", "Add · choose a level")} <ArrowRight size={16} aria-hidden="true" /></Link>
                  )
                ) : (
                  <ExamAddButton code={card.key} name={L(card.name, card.nameEn)} colour={card.colour} added={added} dashboardHref={subsiteHref(slugForCode(card.key as InterestCode))} />
                )}
              </div>
            </article>
          );
        })}
        <article lang="en" className="flex flex-col rounded-3xl border-2 border-[color:var(--border)] bg-[color:var(--surface)] p-6">
          <Link href={apHref} className="flex h-12 w-fit items-center rounded-2xl bg-slate-100 px-4 text-lg font-black text-slate-800" aria-label="Open my AP dashboard">AP</Link>
          <h2 className="mt-4 text-xl font-black text-[color:var(--foreground)]">College Board AP Exams</h2>
          <p className="mt-2 flex-1 text-sm leading-6 text-[color:var(--muted)]">Every AP exam: timed practice mocks, teacher marking and score reports, for students and teachers. No Netfener plan needed.</p>
          <div className="mt-5">
            <Link href={apHref} className="inline-flex items-center gap-1.5 rounded-full bg-slate-800 px-5 py-2.5 text-sm font-black text-white">View AP exams <ArrowRight size={16} aria-hidden="true" /></Link>
          </div>
        </article>
      </div>
    </main>
  );
}
