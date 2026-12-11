import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, BookOpen, Download, Library, PlayCircle, Plus } from "lucide-react";
import { getAuthContext } from "@/server/auth/context";
import { listEnrollmentsForUser, getPurchasedMaterials } from "@/server/services/learning.service";
import { listSavedTopicsWithProgress } from "@/server/services/saved-topics.service";
import { summarizeLearning } from "@/lib/learning-overview";
import { konuAnlatimHref } from "@/lib/konu-links";
import { removeSavedTopicAction } from "@/app/actions/saved-topics";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return { title: t(locale, "Derslerim", "My Courses") };
}

export default async function LessonsPage({ searchParams }: { searchParams: Promise<{ eklendi?: string }> }) {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const user = await getAuthContext();
  if (!user) return null;
  const { eklendi } = await searchParams;

  const [enrollments, materials, savedTopics] = await Promise.all([
    listEnrollmentsForUser(user.id),
    getPurchasedMaterials(user.id),
    listSavedTopicsWithProgress(user.id),
  ]);
  // Derslerim is for video (recorded) lessons — live-only groups live in Canlı Derslerim.
  const videoEnrollments = enrollments.filter((e) => e.course.modules.some((m) => m.lessons.length > 0));
  const courses = videoEnrollments.map((e) => ({
    id: e.courseId,
    title: e.course.product.title,
    ...summarizeLearning(e.course.modules, e.lessonProgresses),
  }));

  return (
    <div className="mx-auto w-full max-w-3xl space-y-8 px-4 py-10 sm:px-6">
      <div>
        <p className="eyebrow">{L("Öğrenmeniz", "Your learning")}</p>
        <h1 className="page-title">{L("Derslerim", "My courses")}</h1>
      </div>

      {eklendi ? (
        <p role="status" className="rounded-xl bg-emerald-50 p-4 text-sm font-semibold text-emerald-800">
          {L("Konu derslerine eklendi. Aşağıdaki Konu Anlatımı derslerim bölümünden çalışmaya başlayabilirsin.", "Added to your topic lessons. You can start studying from My topic lessons below.")}
        </p>
      ) : null}

      <section aria-labelledby="topics-title">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 id="topics-title" className="section-title !text-lg">{L("Konu Anlatımı Derslerim", "My topic lessons")}</h2>
          <Link href="/dashboard/konu-anlatimi" className="secondary-button text-xs">
            <Plus size={16} aria-hidden="true" /> {L("Ders Ekle", "Add lesson")}
          </Link>
        </div>
        {savedTopics.length ? (
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {savedTopics.map((topic) => (
              <li key={topic.topicId} className="dashboard-panel flex flex-col gap-3">
                <div className="flex items-start gap-3">
                  <Library size={20} className="mt-0.5 shrink-0 text-[color:var(--accent-strong)]" aria-hidden="true" />
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[color:var(--muted)]">{topic.examName}</p>
                    <p className="font-bold">{topic.topicName}</p>
                  </div>
                </div>
                <div>
                  <div className="mb-1 flex justify-between text-xs text-[color:var(--muted)]">
                    <span>{topic.completed} / {topic.total} ders</span>
                    <strong>%{topic.percent}</strong>
                  </div>
                  <progress className="learning-progress" value={topic.completed} max={topic.total || 1} aria-label={`${topic.topicName} ilerlemesi`} />
                </div>
                <div className="mt-auto flex flex-wrap gap-2">
                  <Link href={konuAnlatimHref(topic.examSlug, topic.topicSlug)} className="primary-button text-xs">
                    {topic.completed ? L("Devam et", "Continue") : L("Başla", "Start")} <ArrowRight size={15} aria-hidden="true" />
                  </Link>
                  <form action={removeSavedTopicAction.bind(null, topic.topicId)}>
                    <button type="submit" className="ghost-button text-xs">{L("Kaldır", "Remove")}</button>
                  </form>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <div className="learning-empty mt-4">
            <Library size={32} className="mx-auto mb-4 text-[color:var(--accent)]" aria-hidden="true" />
            <h3 className="font-bold">{L("Henüz konu anlatımı dersi eklemedin.", "You haven't added a topic lesson yet.")}</h3>
            <p className="mx-auto mt-3 max-w-lg text-sm leading-7 text-[color:var(--muted)]">
              {L("Sınavını ve çalışmak istediğin konuyu seç, “Ders Ekle” ile buraya ekle.", "Choose your exam and a topic to study, then add it here with “Add lesson”.")}
            </p>
            <Link href="/dashboard/konu-anlatimi" className="primary-button mt-5">{L("Konu seç", "Choose a topic")}</Link>
          </div>
        )}
      </section>

      <section aria-labelledby="courses-title">
        <h2 id="courses-title" className="section-title !text-lg">Video Derslerim</h2>
        {courses.length ? (
          <div className="mt-4 grid gap-5 xl:grid-cols-2">
            {courses.map((course) => (
              <article key={course.id} className="course-card">
                <div className="course-card-header">
                  <div className="mb-4 flex items-center justify-between text-[color:var(--accent-strong)]">
                    <PlayCircle size={24} aria-hidden="true" />
                    <span className="text-xs font-bold">{course.percent === 100 && course.total ? L("Tamamlandı", "Completed") : L("Aktif kurs", "Active course")}</span>
                  </div>
                  <h3 className="text-xl font-extrabold">{course.title}</h3>
                </div>
                <div className="course-card-body">
                  <div>
                    <div className="mb-2 flex justify-between gap-3 text-xs text-[color:var(--muted)]">
                      <span>{course.completed} / {course.total} {L("ders tamamlandı", "lessons completed")}</span>
                      <strong>%{course.percent}</strong>
                    </div>
                    <progress className="learning-progress" value={course.completed} max={course.total || 1} aria-label={`${course.title} ilerlemesi`} />
                  </div>
                  <p className="text-sm leading-6 text-[color:var(--muted)]">
                    {course.nextLesson
                      ? `${L("Sıradaki", "Next")}: ${course.nextLesson.title}`
                      : course.total
                        ? L("Tüm dersler tamamlandı. İstediğiniz zaman tekrar edebilirsiniz.", "All lessons completed. You can review them any time.")
                        : L("Ders içeriği ve canlı program için kursunuzu açın.", "Open your course for its content and live schedule.")}
                  </p>
                  <Link
                    href={`/dashboard/courses/${course.id}${course.nextLesson ? `#lesson-${course.nextLesson.id}` : ""}`}
                    className="primary-button mt-auto"
                  >
                    {course.nextLesson ? L("Derse devam et", "Continue the lesson") : L("Kursu aç", "Open the course")}
                    <ArrowRight size={17} aria-hidden="true" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="learning-empty mt-4">
            <BookOpen size={32} className="mx-auto mb-4 text-[color:var(--accent)]" aria-hidden="true" />
            <h3 className="font-bold">{L("Henüz video dersin yok.", "You have no video courses yet.")}</h3>
            <p className="mx-auto mt-3 max-w-lg text-sm leading-7 text-[color:var(--muted)]">
              {L("Kayıtlı video dersleri olan bir paket satın aldığında, dersler ödemen onaylandıktan sonra burada görünür.", "When you buy a package with recorded video lessons, they appear here once your payment is confirmed.")}
            </p>
            <Link href="/planlar" className="primary-button mt-5">{L("Planları incele", "See the plans")}</Link>
          </div>
        )}
      </section>

      {materials.length ? (
        <section aria-labelledby="materials-title">
          <h2 id="materials-title" className="section-title !text-lg">{L("Satın Aldığım Materyaller", "Materials I bought")}</h2>
          <ul className="mt-4 divide-y divide-[color:var(--border)] rounded-2xl border border-[color:var(--border)]">
            {materials.map((item) => (
              <li key={item.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                <span className="min-w-0 text-sm font-bold">{item.titleSnapshot}</span>
                {item.product.book?.digitalFileUrl ? (
                  <a href={item.product.book.digitalFileUrl} target="_blank" rel="noopener noreferrer" className="ghost-button self-start text-xs">
                    <Download size={14} aria-hidden="true" /> {L("İndir", "Download")}
                  </a>
                ) : (
                  <Link href={`/books/${item.product.slug}`} className="ghost-button self-start text-xs">{L("Görüntüle", "View")}</Link>
                )}
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
