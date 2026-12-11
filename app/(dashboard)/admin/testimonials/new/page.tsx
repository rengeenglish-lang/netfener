import type { Metadata } from "next";
import { listExamTypes } from "@/server/services/catalog.service";
import { createTestimonialAction } from "@/app/actions/admin-testimonials";
import { TestimonialForm } from "@/components/admin/TestimonialForm";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return { title: t(locale, "Yeni Görüş", "New Testimonial") };
}

export default async function NewTestimonialPage() {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const exams = await listExamTypes();
  return (
    <div>
      <p className="eyebrow">{L("Yönetim", "Admin")}</p>
      <h1 className="page-title">{L("Yeni Görüş Ekle", "Add testimonial")}</h1>
      <div className="mt-8 max-w-2xl">
        <TestimonialForm exams={exams} testimonial={null} action={createTestimonialAction} />
      </div>
    </div>
  );
}
