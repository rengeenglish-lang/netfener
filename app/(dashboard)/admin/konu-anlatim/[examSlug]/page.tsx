import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getExamTypeBySlug } from "@/server/services/catalog.service";
import { getExamTypeWithTopics } from "@/server/services/admin-topics.service";
import { deleteTopicAction } from "@/app/actions/admin-topics";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

type Props = { params: Promise<{ examSlug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { examSlug } = await params;
  const exam = await getExamTypeBySlug(examSlug);
  const locale = await getLocale();
  return { title: exam ? `${exam.name} — ${t(locale, "Konu Anlatım", "Topic Lessons")}` : t(locale, "Konu Anlatım", "Topic Lessons") };
}

export default async function AdminExamTopicsPage({ params }: Props) {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const { examSlug } = await params;
  const exam = await getExamTypeBySlug(examSlug);
  if (!exam) notFound();

  const full = await getExamTypeWithTopics(exam.id);
  const topics = full?.topics ?? [];

  return (
    <div>
      <p className="eyebrow">
        <Link href="/admin/konu-anlatim" className="hover:underline">{L("Konu Anlatım", "Topic Lessons")}</Link> › {exam.name}
      </p>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="page-title">{locale === "en" ? `${exam.name} topics` : `${exam.name} Konuları`}</h1>
        <Link href={`/admin/konu-anlatim/${examSlug}/new`} className="primary-button">+ Yeni Konu</Link>
      </div>

      <div className="dashboard-panel mt-8 overflow-x-auto">
        <table className="dashboard-table">
          <thead>
            <tr><th>{L("Sıra", "Order")}</th><th>{L("Konu Adı", "Topic")}</th><th>{L("Kategori", "Category")}</th><th>{L("Soru Sayısı", "Questions")}</th><th>{L("Ders Sayısı", "Lessons")}</th><th></th></tr>
          </thead>
          <tbody>
            {topics.map((topic) => (
              <tr key={topic.id}>
                <td>{topic.displayOrder}</td>
                <td className="font-bold text-[color:var(--foreground)]">
                  {topic.name}
                  {topic.lessons.length === 0 ? <span className="ml-2 text-xs font-bold text-[color:var(--warning)]">{L("⚠ İçerik yok", "⚠ No content")}</span> : null}
                </td>
                <td>{topic.category ?? "—"}</td>
                <td>{topic.questionCount ?? "—"}</td>
                <td>{topic.lessons.length}</td>
                <td className="whitespace-nowrap">
                  <Link href={`/admin/konu-anlatim/${examSlug}/${topic.id}`} className="ghost-button">{L("Düzenle", "Edit")}</Link>
                  <form action={deleteTopicAction.bind(null, examSlug, topic.id)} className="inline">
                    <button type="submit" className="ghost-button text-[color:var(--danger)]">Sil</button>
                  </form>
                </td>
              </tr>
            ))}
            {topics.length === 0 ? (
              <tr><td colSpan={6} className="py-8 text-center text-slate-400">{L("Bu sınav için henüz konu eklenmedi.", "No topics added for this exam yet.")}</td></tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
