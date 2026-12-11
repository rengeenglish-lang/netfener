import type { Metadata } from "next";
import Link from "next/link";
import { Check, Plus } from "lucide-react";
import { getAuthContext } from "@/server/auth/context";
import { listExamTypes, getExamTypeBySlug } from "@/server/services/catalog.service";
import { listExamTopicsWithLessons } from "@/server/services/topics.service";
import { savedTopicIdsForUser } from "@/server/services/saved-topics.service";
import { getPlanAccess } from "@/server/services/plans.service";
import { addSavedTopicAction } from "@/app/actions/saved-topics";
import { konuAnlatimHref } from "@/lib/konu-links";
import { viewerExamAccess } from "@/server/services/exam-access";
import { canOpenExam } from "@/lib/exam-interests";
import { OutsideInterestsNotice } from "@/components/exam-interests/OutsideInterestsNotice";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return { title: t(locale, "Konu Seçimi", "Choose a Topic") };
}

/**
 * Konu Anlatımı entry point inside the dashboard: pick a subject (exam), then a topic, then
 * "Ders Ekle" — which adds it to Derslerim and redirects there.
 */
export default async function TopicSelectionPage({ searchParams }: { searchParams: Promise<{ exam?: string }> }) {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const user = await getAuthContext();
  if (!user) return null;
  const { exam } = await searchParams;
  const { allowed, interests } = await viewerExamAccess();
  if (exam && !canOpenExam(allowed, exam)) return <OutsideInterestsNotice interests={interests} />;
  const [allExams, activeExam, saved, access] = await Promise.all([
    listExamTypes(),
    exam ? getExamTypeBySlug(exam) : Promise.resolve(null),
    savedTopicIdsForUser(user.id),
    getPlanAccess(user),
  ]);
  const exams = allExams.filter((e) => canOpenExam(allowed, e.slug));
  const topics = activeExam ? await listExamTopicsWithLessons(activeExam.id) : [];

  return (
    <div className="mx-auto w-full max-w-4xl space-y-8 px-4 py-10 sm:px-6">
      <div>
        <p className="eyebrow">{L("Konu Anlatımı", "Topic Lessons")}</p>
        <h1 className="page-title">{activeExam ? L(`${activeExam.name} konuları`, `${activeExam.name} topics`) : L("Hangi sınavın konularını çalışmak istersin?", "Which exam's topics do you want to study?")}</h1>
        <p className="page-copy">
          {activeExam
            ? L("Çalışmak istediğin konuyu seç ve “Ders Ekle” ile Derslerim bölümüne ekle.", "Choose a topic to study and add it to My Courses with “Add lesson”.")
            : L("Önce sınavını seç; ardından konuları tek tek derslerine ekleyebilirsin.", "Choose your exam first; then you can add topics to your courses one by one.")}
        </p>
      </div>

      {!access.can("KONU_ANLATIMI") ? (
        <p className="rounded-xl bg-amber-50 p-4 text-sm text-amber-900">
          {L("Konuları derslerine ekleyebilirsin; her sınavın ilk konusu ücretsiz önizlemedir. Tüm konu anlatımlarına erişim Pro ve Premium planlarına dahildir.", "You can add topics to your courses; the first topic of each exam is a free preview. Access to every topic lesson is included in the Pro and Premium plans.")}{" "}
          <Link href="/dashboard/mock-exam#planlar" className="font-bold underline">{L("Planları incele", "See the plans")}</Link>
        </p>
      ) : null}

      <nav aria-label={L("Sınav seçimi", "Exam choice")} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {exams.map((item) => (
          <Link
            key={item.id}
            href={`/dashboard/konu-anlatimi?exam=${item.slug}`}
            aria-current={activeExam?.id === item.id ? "page" : undefined}
            className={`rounded-2xl border p-4 text-sm font-extrabold transition ${
              activeExam?.id === item.id ? "border-[color:var(--brand)] bg-[color:var(--brand)] text-white" : "border-[color:var(--border)] bg-white hover:border-[color:var(--brand)]"
            }`}
          >
            {item.name}
          </Link>
        ))}
      </nav>

      {activeExam ? (
        topics.length ? (
          <ul className="grid gap-3 sm:grid-cols-2">
            {topics.map((topic) => {
              const isSaved = saved.has(topic.id);
              return (
                <li key={topic.id} className="dashboard-panel flex flex-col gap-3">
                  <div>
                    <p className="font-bold">{topic.name}</p>
                    <p className="mt-1 text-xs text-[color:var(--muted)]">
                      {topic.lessons.length} {L("ders", "lessons")}{topic.questionCount ? L(` · sınavda ~${topic.questionCount} soru`, ` · ~${topic.questionCount} questions in the exam`) : ""}
                    </p>
                  </div>
                  <div className="mt-auto flex flex-wrap gap-2">
                    {isSaved ? (
                      <Link href={konuAnlatimHref(activeExam.slug, topic.slug)} className="secondary-button text-xs">
                        <Check size={16} aria-hidden="true" /> {L("Eklendi — Aç", "Added — Open")}
                      </Link>
                    ) : (
                      <form action={addSavedTopicAction.bind(null, topic.id)}>
                        <button type="submit" className="primary-button text-xs">
                          <Plus size={16} aria-hidden="true" /> {L("Ders Ekle", "Add lesson")}
                        </button>
                      </form>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="learning-empty">{L(`${activeExam.name} için konu anlatımları yakında eklenecek.`, `Topic lessons for ${activeExam.name} are coming soon.`)}</p>
        )
      ) : null}
    </div>
  );
}
