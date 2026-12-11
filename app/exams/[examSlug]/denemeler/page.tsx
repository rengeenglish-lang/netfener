import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Monitor, Timer } from "lucide-react";
import { auth } from "@/auth";
import { getAuthContext } from "@/server/auth/context";
import { getActiveGoal } from "@/server/services/diagnostic-goals.service";
import { SwitchExamButton } from "@/components/exams/subsite/ExamContextBanner";
import { listProducts } from "@/server/services/catalog.service";
import { favoriteProductIds } from "@/server/services/favorites.service";
import { getSubsiteExam, countExamPractice } from "@/server/services/exam-subsite.service";
import { subsiteHref } from "@/lib/exam-subsite";
import { ProductGrid } from "@/components/catalog/ProductGrid";
import { EmptyState, FeatureCard, SectionLabel, SubsiteHeader } from "@/components/exams/subsite/SubsiteUi";
import { listHref, trackByCode } from "@/lib/online-denemeler/tracks";
import { releasedCount } from "@/lib/online-denemeler/catalog";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

type Props = { params: Promise<{ examSlug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const exam = await getSubsiteExam((await params).examSlug);
  return exam ? { title: L(`${exam.name} Deneme Sınavları`, `${exam.name} Mock Exams`), alternates: { canonical: subsiteHref(exam.slug, "denemeler") } } : { title: L("Sınav Bulunamadı", "Exam not found") };
}

export default async function ExamMocksPage({ params }: Props) {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const exam = await getSubsiteExam((await params).examSlug);
  if (!exam) notFound();
  const user = await getAuthContext();
  const [{ mockSets }, camps, favoriteIds] = await Promise.all([
    countExamPractice(exam),
    listProducts({ examTypeId: exam.id, category: "MOCK_CAMP" }),
    favoriteProductIds((await auth())?.user?.id),
  ]);
  const goal = user ? await getActiveGoal(user.id) : null;
  const goalMatches = goal?.examTypeId === exam.id;
  const track = trackByCode(exam.code);
  const onlineCount = track ? releasedCount(track) : 0;
  const online = track && onlineCount ? listHref(track) : "/dashboard/mock-exam";
  const href = user ? online : `/register?next=${encodeURIComponent(online)}`;

  return (
    <>
      <SubsiteHeader eyebrow={L("Denemeler", "Mocks")} title={L(`${exam.name} deneme sınavları`, `${exam.name} mock exams`)} copy={L("Gerçek sınav süresiyle tam deneme çöz; sonucunu ve yanlışlarını hemen gör.", "Take a full mock with the real exam time; see your result and mistakes straight away.")} />
      {exam.slug === "ielts" ? (
        <div className="mb-5">
          <FeatureCard href="/ielts/testler" eyebrow={L("IELTS test kütüphanesi", "IELTS test library")} title={L("Bilgisayar ekranında IELTS testi", "IELTS test on a computer screen")} copy={L("Listening, Reading, Writing ve Speaking: kalan süre, soru gezgini ve Review işaretiyle gerçek test ekranı düzeni.", "Listening, Reading, Writing and Speaking: the real test screen layout, with time left, question navigator and Review flag.")} cta={L("Kütüphaneyi aç", "Open the library")} color={exam.color} icon={Monitor} />
        </div>
      ) : null}
      {exam.slug === "toefl" ? (
        <div className="mb-5">
          <FeatureCard href="/toefl/testler" eyebrow={L("TOEFL iBT deneme kütüphanesi", "TOEFL iBT mock library")} title={L("2026 formatında TOEFL iBT denemesi", "TOEFL iBT mock in the 2026 format")} copy={L("Adaptif Reading ve Listening, Build a Sentence, Write an Email, Academic Discussion, Listen and Repeat ve Take an Interview; 1–6 band tahmini.", "Adaptive Reading and Listening, Build a Sentence, Write an Email, Academic Discussion, Listen and Repeat and Take an Interview; a 1–6 band estimate.")} cta={L("Kütüphaneyi aç", "Open the library")} color={exam.color} icon={Monitor} />
        </div>
      ) : null}
      {mockSets || onlineCount ? (
        user && !goalMatches ? (
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[color:var(--border)] bg-[color:var(--surface)] p-6">
            <div><p className="text-lg font-extrabold">{L(`${exam.name} denemelerine geç`, `Switch to ${exam.name} mocks`)}</p><p className="mt-1 text-sm text-[color:var(--muted)]">{L(`Denemeler aktif sınavına göre açılır. Tek tıkla ${exam.name}’e geç.`, `Mocks open for your active exam. Switch to ${exam.name} in one click.`)}</p></div>
            <SwitchExamButton exam={exam.slug} next={online} label={L(`${exam.name} denemelerine başla`, `Start ${exam.name} mocks`)} />
          </div>
        ) : <FeatureCard href={href} eyebrow={onlineCount ? L(`${onlineCount} online ${exam.name} denemesi`, `${onlineCount} online ${exam.name} mocks`) : L(`${mockSets} online deneme`, `${mockSets} online mocks`)} title={user ? L("Denemeye başla", "Start a mock") : L("Ücretsiz üye ol, denemeleri gör", "Sign up free to see the mocks")} copy={L("Süre tutulur, otomatik puanlanır ve kaldığın yerden devam edebilirsin.", "Timed, scored automatically, and you can carry on where you left off.")} cta={user ? L("Denemelere git", "Go to the mocks") : L("Üye ol", "Sign up")} color={exam.color} icon={Timer} />
      ) : (
        <EmptyState icon={Timer} title={L(`${exam.name} online denemeleri hazırlanıyor`, `${exam.name} online mocks are being prepared`)} copy={L("Bu sınav için online deneme henüz yayında değil.", "No online mock is published for this exam yet.")} action={<Link href={subsiteHref(exam.slug, "pratik")} className="secondary-button">{L("Pratik sorulara git", "Go to practice questions")}</Link>} />
      )}
      {camps.length ? (
        <>
          <SectionLabel>{L("Deneme kampları", "Mock camps")}</SectionLabel>
          <ProductGrid favoriteIds={favoriteIds} products={camps} emptyLabel="" />
        </>
      ) : null}
    </>
  );
}
