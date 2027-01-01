import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getAuthContext } from "@/server/auth/context";
import { getSubsiteExam, getExamTopicsWithProgress, skillProgress } from "@/server/services/exam-subsite.service";
import { subsiteHref, isYokdil } from "@/lib/exam-subsite";
import { ProgressBar, SectionLabel, SkillTile, SubsiteCard } from "@/components/exams/subsite/SubsiteUi";
import { t } from "@/lib/i18n";
import { skillText } from "@/lib/exam-subsite";
import { getLocale } from "@/lib/i18n-server";
import { hasLiveDiagnostic } from "@/lib/diagnostics/exam-family";
import { getPlanAccess } from "@/server/services/plans.service";
import { PreviewButton } from "@/components/access/PreviewButton";

type Props = { params: Promise<{ examSlug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const exam = await getSubsiteExam((await params).examSlug);
  if (!exam) return { title: L("Sınav Bulunamadı", "Exam not found") };
  const title = L(`${exam.name} Hazırlık`, `${exam.name} Preparation`);
  const description = locale === "en" ? `Prepare for ${exam.name} with lessons, practice questions and mock exams.` : exam.shortDescription ?? exam.content?.description ?? `${exam.name} sınavına konu anlatımları, pratik sorular ve deneme sınavlarıyla hazırlanın.`;
  return { title, description, alternates: { canonical: `/exams/${exam.slug}` }, openGraph: { title, description, type: "website" } };
}

export default async function ExamHomePage({ params }: Props) {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const exam = await getSubsiteExam((await params).examSlug);
  if (!exam) notFound();
  const user = await getAuthContext();
  const hasPlan = (await getPlanAccess(user)).can("KONU_ANLATIMI");
  const topics = await getExamTopicsWithProgress(exam.id, user?.id);
  const skills = skillProgress(topics);
  const byQuestionType = !topics.some((t) => t.category);
  const name = isYokdil(exam.code) ? exam.name.replace(/^YÖKDİL\s*/i, "YÖKDİL · ") : exam.name;
  const first = user?.name?.split(" ")[0];
  // Visitors can try the exam's questions in the free level test, without an account.
  const freeLevelTest = hasLiveDiagnostic(exam.code) ? `/seviye-testi/${exam.slug}` : "/seviye-testi";

  return (
    <>
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-sm text-[color:var(--muted)]">{user ? L("Tekrar hoş geldin", "Welcome back") : locale === "en" ? `${exam.name} preparation` : exam.content?.badge ?? `${exam.name} hazırlık`}</p>
          <h1 className="mt-1 text-3xl font-extrabold tracking-[-.025em] sm:text-4xl">{first ? L(`Merhaba, ${first} 👋`, `Hello, ${first} 👋`) : locale === "en" ? `Your ${exam.name} preparation is here.` : exam.content?.headline ?? `${exam.name} hazırlığın burada.`}</h1>
          <p className="mt-2 max-w-2xl text-[color:var(--muted)]">{user ? L(`${name} hazırlığın`, `Your ${name} preparation`) : locale === "en" ? `Lessons, practice questions and mock exams for ${exam.name}.` : exam.content?.description}</p>
        </div>
        {!user || !hasPlan ? (
          <div className="flex flex-wrap items-center gap-2">
            {!user ? <Link href={`/register?next=${encodeURIComponent(subsiteHref(exam.slug))}`} className="primary-button">{L("Ücretsiz başla", "Start free")}</Link> : null}
            <PreviewButton name={L(`${exam.name} önizlemesi`, `${exam.name} preview`)} previewHref={`/konu-anlatim?exam=${exam.slug}`} signedIn={Boolean(user)} itemWord={["konu", "topics"]} className="secondary-button" />
            {!user ? <Link href={freeLevelTest} className="ghost-button">{L("Ücretsiz seviye testi", "Free level test")}</Link> : null}
          </div>
        ) : null}
      </header>

      <SectionLabel>{byQuestionType ? L("Soru tipleri", "Question types") : L("Beceriler", "Skills")}</SectionLabel>
      <ul className={`grid gap-3 sm:grid-cols-2 ${skills.length > 4 ? "lg:grid-cols-3" : ""}`}>
        {skills.map((s) => (
          <li key={s.key}>
            <SubsiteCard href={`${subsiteHref(exam.slug, "konular")}?beceri=${s.key}`} className="flex h-full items-center gap-4">
              <SkillTile skillKey={s.key} color={exam.color} />
              <div className="min-w-0 flex-1">
                <p className="font-bold">{skillText(s, locale).title}</p>
                <p className="text-sm text-[color:var(--muted)]">{s.topics ? L(`${s.topics} konu · ${s.lessons} ders`, `${s.topics} topics · ${s.lessons} lessons`) : skillText(s, locale).copy}</p>
                {user && s.lessons ? <ProgressBar percent={s.percent} label={L("İlerleme", "Progress")} /> : null}
              </div>
            </SubsiteCard>
          </li>
        ))}
      </ul>

    </>
  );
}
