"use client";

import { useActionState } from "react";
import { createResourceAction, type ResourceFormState } from "@/app/actions/admin-resources";
import { t } from "@/lib/i18n";
import { useLocale } from "@/components/i18n/LocaleProvider";

export function ResourceForm({ exams }: { exams: { id: string; name: string }[] }) {
  const locale = useLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const [state, action, pending] = useActionState(createResourceAction, { status: "idle" } as ResourceFormState);
  return (
    <form action={action} className="panel grid gap-4 sm:grid-cols-2">
      <div className="sm:col-span-2">
        <label className="label" htmlFor="title">{L("Başlık", "Title")}</label>
        <input id="title" name="title" required className="auth-input" />
      </div>
      <div className="sm:col-span-2">
        <label className="label" htmlFor="description">{L("Kısa açıklama (opsiyonel)", "Short description (optional)")}</label>
        <input id="description" name="description" className="auth-input" />
      </div>
      <div className="sm:col-span-2">
        <label className="label" htmlFor="fileUrl">{L("Dosya bağlantısı (PDF vb.)", "File link (PDF etc.)")}</label>
        <input id="fileUrl" name="fileUrl" type="url" required placeholder="https://" className="auth-input" />
      </div>
      <div>
        <label className="label" htmlFor="examTypeId">{L("Sınav", "Exam")}</label>
        <select id="examTypeId" name="examTypeId" required className="auth-input">
          {exams.map((exam) => <option key={exam.id} value={exam.id}>{exam.name}</option>)}
        </select>
      </div>
      <div>
        <label className="label" htmlFor="kind">{L("Bölüm", "Section")}</label>
        <select id="kind" name="kind" className="auth-input">
          <option value="E_BOOK">{L("E-Kitaplar", "E-books")}</option>
          <option value="TOPIC">{L("Konu Konu", "Topic by topic")}</option>
          <option value="PDF_MOCK">{L("PDF Denemeler", "PDF mocks")}</option>
        </select>
      </div>
      {state.status === "error" ? <p role="alert" className="text-sm font-semibold text-[color:var(--danger)] sm:col-span-2">{state.message}</p> : null}
      {state.status === "success" ? <p role="status" className="text-sm font-semibold text-emerald-700 sm:col-span-2">{state.message}</p> : null}
      <button type="submit" disabled={pending} className="primary-button sm:col-span-2 sm:w-fit">{pending ? L("Ekleniyor…", "Adding…") : L("Kaynak ekle", "Add resource")}</button>
    </form>
  );
}
