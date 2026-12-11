import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ClipboardList, Compass } from "lucide-react";
import { getAuthContext } from "@/server/auth/context";
import { getActiveGoal } from "@/server/services/diagnostic-goals.service";
import { getSubsiteExam, countExamPractice } from "@/server/services/exam-subsite.service";
import { subsiteHref } from "@/lib/exam-subsite";
import { EmptyState, FeatureCard, SubsiteCard, SubsiteHeader } from "@/components/exams/subsite/SubsiteUi";
import { SwitchExamButton } from "@/components/exams/subsite/ExamContextBanner";
import { DenemeCallout } from "@/components/online-deneme/DenemeCallout";
import { trackByCode } from "@/lib/online-denemeler/tracks";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

type Props = { params: Promise<{ examSlug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const exam = await getSubsiteExam((await params).examSlug);
  return exam ? { title: L(`${exam.name} Pratik Sorular`, `${exam.name} Practice Questions`), alternates: { canonical: subsiteHref(exam.slug, "pratik") } } : { title: L("Sınav Bulunamadı", "Exam not found") };
}

export default async function ExamPracticePage({ params }: Props) {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const exam = await getSubsiteExam((await params).examSlug);
  if (!exam) notFound();
  const user = await getAuthContext();
  const [{ practice }, goal] = await Promise.all([countExamPractice(exam), user ? getActiveGoal(user.id) : null]);
  const goalMatches = goal?.examTypeId === exam.id;
  const nf = new Intl.NumberFormat(L("tr-TR", "en-GB"));
  const track = trackByCode(exam.code);

  return (
    <>
      <SubsiteHeader eyebrow={L("Pratik", "Practice")} title={L(`${exam.name} pratik soruları`, `${exam.name} practice questions`)} copy={L("Konu konu soru çöz; her sorunun açıklamasını incele, yanlışların Hatalarım’a eklenir.", "Solve questions topic by topic; study each explanation, and your mistakes go to My Mistakes.")} />
      {practice ? (
        <div className="grid gap-3 sm:grid-cols-2">
          {user && !goalMatches ? (
            <div className="flex flex-col justify-between rounded-2xl border border-[color:var(--border)] bg-[color:var(--surface)] p-6">
              <div><p className="text-xs font-bold uppercase tracking-[.14em] text-[color:var(--muted)]">{nf.format(practice)} {L("soru", "questions")}</p><p className="mt-1 text-lg font-extrabold">{L(`${exam.name} pratiğine geç`, `Switch to ${exam.name} practice`)}</p><p className="mt-1.5 text-sm text-[color:var(--muted)]">{L(`Pratik sorular aktif sınavına göre gelir. Tek tıkla ${exam.name}’e geç ve sorulara başla.`, `Practice questions follow your active exam. Switch to ${exam.name} in one click and start.`)}</p></div>
              <div className="mt-4"><SwitchExamButton exam={exam.slug} next="/dashboard/practice" label={L(`${exam.name} ile pratiğe başla`, `Start practising ${exam.name}`)} /></div>
            </div>
          ) : <FeatureCard
            href={!user ? `/register?next=${encodeURIComponent(subsiteHref(exam.slug, "pratik"))}` : "/dashboard/practice"}
            eyebrow={L(`${nf.format(practice)} soru`, `${nf.format(practice)} questions`)}
            title={user ? L("Pratiğe devam et", "Continue practising") : L("Ücretsiz üye ol, pratiğe başla", "Sign up free and start practising")}
            copy={L("Soru tipleri ve konular sınavın gerçek formatına göre.", "Question types and topics follow the real exam format.")}
            cta={user ? L("Sorulara git", "Go to the questions") : L("Üye ol", "Sign up")}
            color={exam.color}
            icon={ClipboardList}
          />}
          <SubsiteCard href={user ? "/seviye-tespit" : `/register?next=${encodeURIComponent("/seviye-tespit")}`} className="flex flex-col justify-between">
            <div><Compass aria-hidden="true" className="text-[color:var(--accent-strong)]" /><p className="mt-3 font-bold">{L("Önce seviyeni ölç", "Measure your level first")}</p><p className="text-sm text-[color:var(--muted)]">{L("Seviye tespiti, hangi konulardan başlaman gerektiğini gösterir.", "The level test shows which topics to start with.")}</p></div>
            <span className="mt-4 text-sm font-bold text-[color:var(--accent-strong)]">Seviye tespitine git →</span>
          </SubsiteCard>
        </div>
      ) : (
        <EmptyState icon={ClipboardList} title={L(`${exam.name} pratik soruları hazırlanıyor`, `${exam.name} practice questions are being prepared`)} copy={L("Bu sınav için soru havuzu henüz yayında değil. Konu anlatımlarıyla başlayabilirsin.", "The question bank for this exam is not published yet. You can start with the lessons.")} action={<Link href={subsiteHref(exam.slug, "konular")} className="secondary-button">{L("Konu anlatımı", "Lessons")}</Link>} />
      )}
      {track ? <DenemeCallout track={track} signedIn={Boolean(user)} /> : null}
    </>
  );
}
