import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getExamTypeBySlug } from "@/server/services/catalog.service";
import { createTopicAction } from "@/app/actions/admin-topics";
import { TopicForm } from "@/components/admin/TopicForm";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return { title: t(locale, "Yeni Konu", "New Topic") };
}

type Props = { params: Promise<{ examSlug: string }> };

export default async function NewTopicPage({ params }: Props) {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const { examSlug } = await params;
  const exam = await getExamTypeBySlug(examSlug);
  if (!exam) notFound();

  return (
    <div>
      <p className="eyebrow">
        <Link href="/admin/konu-anlatim" className="hover:underline">{L("Konu Anlatım", "Topic Lessons")}</Link> ›{" "}
        <Link href={`/admin/konu-anlatim/${examSlug}`} className="hover:underline">{exam.name}</Link>
      </p>
      <h1 className="page-title">Yeni Konu Ekle</h1>
      <div className="mt-8 max-w-3xl">
        <TopicForm topic={null} action={createTopicAction.bind(null, examSlug, exam.id)} />
      </div>
    </div>
  );
}
