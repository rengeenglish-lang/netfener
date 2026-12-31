import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ClipboardList, Compass, Library, Mic2, Timer, Type, Users } from "lucide-react";
import { getAuthContext } from "@/server/auth/context";
import { getSubsiteExam, getExamTopicsWithProgress, skillProgress } from "@/server/services/exam-subsite.service";
import { subsiteHref, isYokdil } from "@/lib/exam-subsite";
import { FeatureCard, ProgressBar, SectionLabel, SkillTile, SubsiteCard } from "@/components/exams/subsite/SubsiteUi";
import { t } from "@/lib/i18n";
import { skillText } from "@/lib/exam-subsite";
import { STAT_EN } from "@/lib/exam-landing";
import { getLocale } from "@/lib/i18n-server";
import { hasLiveDiagnostic } from "@/lib/diagnostics/exam-family";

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

const SPEAKING: Partial<Record<string, string>> = { IELTS: "/dashboard/speaking-practice/ielts", TOEFL: "/dashboard/speaking-practice/toefl" };

export default async function ExamHomePage({ params }: Props) {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const exam = await getSubsiteExam((await params).examSlug);
  if (!exam) notFound();
  const user = await getAuthContext();
  const topics = await getExamTopicsWithProgress(exam.id, user?.id);
  const skills = skillProgress(topics);
  const byQuestionType = !topics.some((t) => t.category);
  const member = (href: string) => (user ? href : `/register?next=${encodeURIComponent(href)}`);
  const name = isYokdil(exam.code) ? exam.name.replace(/^YÖKDİL\s*/i, "YÖKDİL · ") : exam.name;
  const speaking = SPEAKING[exam.code];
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
        {!user ? (
          <div className="flex flex-wrap gap-2">
            <Link href={`/register?next=${encodeURIComponent(subsiteHref(exam.slug))}`} className="primary-button">{L("Ücretsiz başla", "Start free")}</Link>
            <Link href={freeLevelTest} className="secondary-button">{L("Ücretsiz seviye testi çöz", "Take the free level test")}</Link>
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

      <div className="mt-4">
        <FeatureCard href={subsiteHref(exam.slug, "denemeler")} eyebrow={L("Tam deneme", "Full mock")} title={L(`${name} deneme sınavları`, `${name} mock exams`)} copy={L("Gerçek sınav süresiyle tam deneme çöz, sonucunu hemen gör.", "Take a full mock with the real exam time and see your result straight away.")} cta={L("Denemelere git", "Go to the mocks")} color={exam.color} icon={Timer} />
      </div>

      <ul className="mt-4 grid gap-3 sm:grid-cols-2">
        <li><FeatureCard href={subsiteHref(exam.slug, "pratik")} title={L("Pratik sorular", "Practice questions")} copy={L("Konu konu soru çöz, açıklamaları incele.", "Solve questions topic by topic and study the explanations.")} cta={L("Pratiğe başla", "Start practising")} color={exam.color} icon={ClipboardList} /></li>
        {speaking ? (
          <li><FeatureCard href={member(speaking)} eyebrow={L("Yeni", "New")} title={L("Speaking pratiği", "Speaking practice")} copy={L("Sınav formatında konuşma görevleriyle pratik yap.", "Practise with speaking tasks in the exam format.")} cta={L("Konuşmaya başla", "Start speaking")} color={exam.color} icon={Mic2} /></li>
        ) : (
          <li><FeatureCard href={member("/dashboard/kelime-motoru")} title={L("Kelime Motoru", "Vocabulary Engine")} copy={L("Seviyene göre kelime setleri, kartlar ve notlar.", "Word sets for your level, flashcards and notes.")} cta={L("Kelimelere başla", "Start with words")} color={exam.color} icon={Type} /></li>
        )}
      </ul>

      <SectionLabel>{L("Hazırlığını tamamla", "Complete your preparation")}</SectionLabel>
      <ul className="grid gap-3 sm:grid-cols-3">
        <li><SubsiteCard href={user ? "/seviye-tespit" : freeLevelTest} className="h-full"><Compass aria-hidden="true" className="text-[color:var(--accent-strong)]" /><p className="mt-3 font-bold">{L("Seviye tespiti", "Level test")}</p><p className="text-sm text-[color:var(--muted)]">{L("Eksiklerini gör, nereden başlayacağını öğren.", "See your gaps and find out where to start.")}</p></SubsiteCard></li>
        <li><SubsiteCard href={subsiteHref(exam.slug, "canli-dersler")} className="h-full"><Users aria-hidden="true" className="text-[color:var(--accent-strong)]" /><p className="mt-3 font-bold">{L("Canlı grup dersleri", "Live group lessons")}</p><p className="text-sm text-[color:var(--muted)]">{L(`${name} için küçük gruplarda programlı ders.`, `Scheduled lessons in small groups for ${name}.`)}</p></SubsiteCard></li>
        <li><SubsiteCard href={subsiteHref(exam.slug, "kaynaklar")} className="h-full"><Library aria-hidden="true" className="text-[color:var(--accent-strong)]" /><p className="mt-3 font-bold">{L("Kaynaklar", "Resources")}</p><p className="text-sm text-[color:var(--muted)]">{L(`${name} kitapları ve çalışma paketleri.`, `${name} books and study packs.`)}</p></SubsiteCard></li>
      </ul>

      {exam.content?.stats.length ? (
        <>
          <SectionLabel>{L("Sınavı tanı", "About the exam")}</SectionLabel>
          <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {exam.content.stats.map((s) => (
              <SubsiteCard key={s.label} className="text-center">
                <dt className="sr-only">{locale === "en" ? STAT_EN[s.label] ?? s.label : s.label}</dt>
                <dd className="text-2xl font-extrabold" style={{ color: exam.color }}>{locale === "en" ? STAT_EN[s.value] ?? s.value : s.value}</dd>
                <dd className="mt-1 text-xs text-[color:var(--muted)]">{locale === "en" ? STAT_EN[s.label] ?? s.label : s.label}</dd>
              </SubsiteCard>
            ))}
          </dl>
        </>
      ) : null}
    </>
  );
}
