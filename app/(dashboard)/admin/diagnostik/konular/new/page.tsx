import Link from "next/link";
import type { Metadata } from "next";
import { DiagnosticTopicForm } from "@/components/admin/DiagnosticTopicForm";
import { createDiagnosticTopicAction } from "@/app/actions/admin-diagnostic-topics";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return { title: t(locale, "Yeni Konu", "New Topic") };
}

export default function NewDiagnosticTopicPage() {
  return (
    <div>
      <p className="eyebrow">
        <Link href="/admin/diagnostik/konular" className="hover:underline">Seviye Tespit Konuları</Link> › Yeni
      </p>
      <h1 className="page-title">Yeni Konu</h1>
      <div className="mt-8 max-w-2xl">
        <DiagnosticTopicForm topic={null} action={createDiagnosticTopicAction} />
      </div>
    </div>
  );
}
