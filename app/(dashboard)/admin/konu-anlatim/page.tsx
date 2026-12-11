import Link from "next/link";
import type { Metadata } from "next";
import { listExamTypesForAdmin, getExamTypeWithTopics } from "@/server/services/admin-topics.service";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return { title: t(locale, "Konu Anlatım Yönetimi", "Topic Lesson Management") };
}

export default async function AdminKonuAnlatimPage() {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const exams = await listExamTypesForAdmin();
  const examsWithTopics = await Promise.all(
    exams.map(async (exam) => ({ exam, full: await getExamTypeWithTopics(exam.id) }))
  );

  return (
    <div>
      <p className="eyebrow">{L("Yönetim", "Admin")}</p>
      <h1 className="page-title">{L("Konu Anlatım", "Topic Lessons")}</h1>
      <p className="page-copy">{L("Bir sınav seçerek konularını ve derslerini düzenleyin, ekleyin veya silin.", "Choose an exam to edit, add or delete its topics and lessons.")}</p>

      <div className="dashboard-panel mt-8 overflow-x-auto">
        <table className="dashboard-table">
          <thead>
            <tr><th>{L("Sınav", "Exam")}</th><th>{L("Konu Sayısı", "Topics")}</th><th>{L("Ders Sayısı", "Lessons")}</th><th></th></tr>
          </thead>
          <tbody>
            {examsWithTopics.map(({ exam, full }) => {
              const topics = full?.topics ?? [];
              const lessonCount = topics.reduce((sum, topic) => sum + topic.lessons.length, 0);
              return (
                <tr key={exam.id}>
                  <td className="font-bold text-[color:var(--foreground)]">{exam.name}</td>
                  <td>{topics.length}</td>
                  <td>{lessonCount}</td>
                  <td className="whitespace-nowrap">
                    <Link href={`/admin/konu-anlatim/${exam.slug}`} className="ghost-button">{L("Yönet", "Manage")}</Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
