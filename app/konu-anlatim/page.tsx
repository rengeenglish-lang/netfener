import { canPreviewFirstTopic } from "@/server/services/exam-access";
import { PageHero } from "@/components/ui/PageHero";
import { PREVIEW_ITEMS } from "@/lib/preview";
import Link from "next/link";
import type { Metadata } from "next";
import {
  listExamTypes,
  getExamTypeBySlug,
} from "@/server/services/catalog.service";
import {
  listExamTopicsWithLessons,
  getCompletedTopicLessonIdsForUser,
  getTopicNotesForUser,
} from "@/server/services/topics.service";
import { getAuthContext } from "@/server/auth/context";
import { getPlanAccess } from "@/server/services/plans.service";
import { KonuAnlatimDashboard } from "@/components/topics/KonuAnlatimDashboard";
import { ArrowRight, Lock } from "lucide-react";
import { viewerExamAccess } from "@/server/services/exam-access";
import { ExamFrame } from "@/components/exams/subsite/ExamFrame";
import { ExamPickerDropdown } from "@/components/topics/ExamPickerDropdown";
import { canOpenExam } from "@/lib/exam-interests";
import { OutsideInterestsNotice } from "@/components/exam-interests/OutsideInterestsNotice";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return { title: t(locale, "Konu Anlatım", "Lessons") };
}

/** The seven subject buttons, in the order the brief lists them. */
const SUBJECTS = [
  { slug: "ielts", name: "IELTS", copy: "Reading, Listening, Writing ve Speaking", nameEn: "IELTS", copyEn: "Reading, Listening, Writing and Speaking" },
  { slug: "toefl", name: "TOEFL", copy: "Güncel iBT formatının tüm bölümleri", nameEn: "TOEFL", copyEn: "Every section of the current iBT format" },
  { slug: "pte", name: "PTE", copy: "Speaking, Writing, Reading ve Listening görevleri", nameEn: "PTE", copyEn: "Speaking, Writing, Reading and Listening tasks" },
  { slug: "yds", name: "YDS", copy: "Kelime, gramer, çeviri ve paragraf", nameEn: "YDS", copyEn: "Vocabulary, grammar, translation and reading" },
  { slug: "yokdil-sosyal-bilimler", name: "YÖKDİL Sosyal Bilimler", copy: "Sosyal bilimler metinleriyle gramer ve okuma", nameEn: "YÖKDİL Social Sciences", copyEn: "Grammar and reading with social science texts" },
  { slug: "yokdil-saglik-bilimleri", name: "YÖKDİL Sağlık Bilimleri", copy: "Sağlık bilimleri metinleriyle gramer ve okuma", nameEn: "YÖKDİL Health Sciences", copyEn: "Grammar and reading with health science texts" },
  { slug: "yokdil-fen-bilimleri", name: "YÖKDİL Fen Bilimleri", copy: "Fen bilimleri metinleriyle gramer ve okuma", nameEn: "YÖKDİL Natural Sciences", copyEn: "Grammar and reading with science texts" },
] as const;

function formatWeightPercent(questionCount: number, totalQuestions: number) {
  if (totalQuestions === 0) return "—";
  const percent = (questionCount / totalQuestions) * 100;
  const rounded = Math.round(percent * 100) / 100;
  return `%${rounded.toString().replace(".", ",")}`;
}

type Props = { searchParams: Promise<{ exam?: string; topic?: string }> };

export default async function TopicsIndexPage({ searchParams }: Props) {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const { exam, topic: topicSlug } = await searchParams;
  const user = await getAuthContext();
  const access = await getPlanAccess(user);
  const hasAccess = access.can("KONU_ANLATIMI");
  // Learners see only the exams they chose in Sınavlarım (everyone else sees all seven).
  const { allowed, interests } = await viewerExamAccess();
  const subjects = SUBJECTS.filter((s) => canOpenExam(allowed, s.slug));

  if (!exam) {
    return (
      <main className="inner-page mx-auto w-full max-w-[1320px] px-4 py-14 sm:px-6 lg:px-8">
        <PageHero>
          <p className="eyebrow">{L("Konu Anlatım", "Lessons")}</p>
          <h1 className="page-title">{L("Sınavına konu konu, sıfırdan hazırlan", "Prepare for your exam topic by topic, from scratch")}</h1>
          <p className="page-copy !text-lg !font-semibold">
            {L("Bir sınav seç ve içeriği aç. Her sınavın ilk konusu ücretsiz önizlemedir; tüm konulara erişim planına dahildir.", "Choose an exam and open its content. The first topic of each exam is a free preview; access to all topics is in your plan.")}
          </p>
        </PageHero>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {subjects.map((subject) => (
            <Link
              key={subject.slug}
              href={`/konu-anlatim?exam=${subject.slug}`}
              className="group flex flex-col rounded-3xl border border-slate-200 bg-white p-6 shadow-[0_12px_35px_rgb(var(--shadow-rgb)/.07)] transition hover:-translate-y-1 hover:border-blue-300"
            >
              <h2 className="text-xl font-black text-slate-900">{L(subject.name, subject.nameEn)}</h2>
              <p className="mt-2 text-sm leading-6 text-slate-600">{L(subject.copy, subject.copyEn)}</p>
              <span className="mt-5 inline-flex w-fit items-center gap-1.5 rounded-full bg-[color:var(--accent)] px-3.5 py-1.5 text-xs font-bold text-white transition group-hover:bg-[color:var(--accent-strong)]">
                {hasAccess ? null : <Lock size={13} aria-hidden="true" />}
                {L("İçeriği Aç", "Open the content")} <ArrowRight size={14} aria-hidden="true" />
              </span>
            </Link>
          ))}
        </div>
        {!hasAccess ? (
          <p className="mt-8 text-center text-sm text-slate-600">
            {L("Tüm konu anlatımlarına erişim Pro ve Premium planlarına dahildir.", "Access to all lessons is included in the Pro and Premium plans.")}{" "}
            <Link href="/planlar" className="font-bold text-[color:var(--accent-strong)] underline">{L("Planları incele", "See the plans")}</Link>
          </p>
        ) : null}
      </main>
    );
  }

  const examSlug = exam;
  if (!canOpenExam(allowed, examSlug)) {
    return (
      <main className="inner-page mx-auto w-full max-w-[1320px] px-4 py-14 sm:px-6 lg:px-8">
        <OutsideInterestsNotice interests={interests} examName={SUBJECTS.find((s) => s.slug === examSlug)?.name} />
      </main>
    );
  }
  const [exams, activeExam] = await Promise.all([
    listExamTypes(),
    getExamTypeBySlug(examSlug),
  ]);
  const allTopics = activeExam
    ? await listExamTopicsWithLessons(activeExam.id)
    : [];
  // Without a plan the first PREVIEW_ITEMS topics are a free preview; the rest are sent without their lesson
  // bodies/videos so the paid content never reaches the browser.
  // Ücretsiz plan: the first topic is open only for the exam the learner chose in Sınavlarım.
  const preview = !hasAccess && (await canPreviewFirstTopic(user?.id, examSlug));
  const lockedTopicIds = hasAccess ? [] : allTopics.slice(preview ? PREVIEW_ITEMS : 0).map((t) => t.id);
  const topics = hasAccess
    ? allTopics
    : allTopics.map((t, i) => (i < PREVIEW_ITEMS && preview ? t : { ...t, lessons: t.lessons.map((l) => ({ ...l, contentBody: null, contentBodyEn: null, videoUrl: null })) }));
  const initialTopicId = topics.find((t) => t.slug === topicSlug)?.id;
  const [completedLessonIds, notes] = await Promise.all([
    user
      ? getCompletedTopicLessonIdsForUser(user.id)
      : Promise.resolve(new Set<string>()),
    user && activeExam
      ? getTopicNotesForUser(user.id, activeExam.id)
      : Promise.resolve({}),
  ]);
  const totalQuestions = topics.reduce(
    (sum, topic) => sum + (topic.questionCount ?? 0),
    0,
  );

  return (
    <ExamFrame slug={examSlug} contentClassName="" topbar>
    <main className="inner-page mx-auto w-full max-w-[1680px] px-4 pb-14 pt-4 sm:px-6 lg:px-8">
      {/* The exam menu sits in the top bar above; this header stays one line so the lesson starts high. */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0">
          <p className="eyebrow">{L("Konu Anlatım", "Lessons")}</p>
          <h1 className="text-2xl font-extrabold tracking-[-.02em] sm:text-3xl">{L(`${activeExam?.name ?? ""} konu anlatımı`, `${activeExam?.name ?? ""} lessons`)}</h1>
          <p className="mt-1 text-sm text-[color:var(--muted)]">{L("Her konunun sınavda kaç soru getirdiğini gör, dersleri sırayla tamamla.", "See how many exam questions each topic brings and complete the lessons in order.")}</p>
        </div>
        <ExamPickerDropdown
          current={{ slug: examSlug, name: activeExam?.name ?? examSlug }}
          exams={exams.filter((item) => canOpenExam(allowed, item.slug)).map((item) => ({ slug: item.slug, name: item.name }))}
          hrefFor={(slug) => `/konu-anlatim?exam=${slug}`}
          allHref="/konu-anlatim"
        />
      </div>

      {topics.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-dashed border-slate-200 px-5 py-10 text-center">
          <p className="font-bold text-slate-900">
            {L(`${activeExam?.name ?? "Bu sınav"} için konu anlatımları yakında burada olacak`, `Lessons for ${activeExam?.name ?? "this exam"} will be here soon`)}
          </p>
          <p className="mt-2 text-sm text-slate-500">
            {locale === "en" ? <>You can browse <Link href="/konu-anlatim" className="underline">other exams’</Link> lessons.</> : <><Link href="/konu-anlatim" className="underline">Diğer sınavların</Link> konu anlatımlarını inceleyebilirsin.</>}
          </p>
        </div>
      ) : (
        <>
          <details className="relative mt-4 overflow-x-auto rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_12px_35px_rgb(var(--shadow-rgb)/.07)] sm:p-6">
            <summary className="cursor-pointer list-none">
              <span className="text-lg font-extrabold tracking-[-.01em] text-slate-900">
                {L(`${activeExam?.name} Soru Dağılımı`, `${activeExam?.name} Question Distribution`)}
              </span>
              <span className="ml-2 text-sm font-semibold text-slate-500">
                {L("(görmek için tıkla)", "(click to see)")}
              </span>
            </summary>
            <p className="mt-3 text-xs font-semibold text-slate-500 sm:hidden">
              {L("← Tüm sütunları görmek için tabloyu yana kaydırın →", "← Scroll the table sideways to see every column →")}
            </p>
            <table className="dashboard-table mt-4">
              <thead>
                <tr>
                  <th>{L("Konu Adı", "Topic")}</th>
                  <th className="text-right">{L("Soru Sayısı", "Questions")}</th>
                  <th className="text-right">{L("Ağırlık (%)", "Weight (%)")}</th>
                  <th className="text-right">{L("Konu Sayısı", "Topics")}</th>
                </tr>
              </thead>
              <tbody>
                {topics.map((topic) => (
                  <tr key={topic.id}>
                    <td className="font-semibold text-slate-900">
                      {topic.name}
                    </td>
                    <td className="text-right font-bold">
                      {topic.questionCount ?? "—"}
                    </td>
                    <td className="text-right">
                      {formatWeightPercent(
                        topic.questionCount ?? 0,
                        totalQuestions,
                      )}
                    </td>
                    <td className="text-right">{topic.lessons.length}</td>
                  </tr>
                ))}
                <tr>
                  <td className="font-extrabold text-slate-900">Toplam</td>
                  <td className="text-right font-extrabold text-blue-700">
                    {totalQuestions}
                  </td>
                  <td className="text-right font-extrabold text-blue-700">
                    %100
                  </td>
                  <td className="text-right font-extrabold text-blue-700">
                    {topics.reduce(
                      (sum, topic) => sum + topic.lessons.length,
                      0,
                    )}
                  </td>
                </tr>
              </tbody>
            </table>
          </details>

          <div className="mt-5">
            <KonuAnlatimDashboard
              key={`${activeExam?.id ?? examSlug}-${topicSlug ?? ""}`}
              examName={activeExam?.name ?? ""}
              examSlug={examSlug}
              topics={topics}
              initialCompletedLessonIds={[...completedLessonIds]}
              initialNotes={notes}
              isSignedIn={Boolean(user)}
              initialTopicId={initialTopicId}
              lockedTopicIds={lockedTopicIds}
            />
          </div>
        </>
      )}
    </main>
    </ExamFrame>
  );
}
