import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { listExamTypes } from "@/server/services/catalog.service";
import { getTestimonial } from "@/server/services/admin-testimonials.service";
import { updateTestimonialAction } from "@/app/actions/admin-testimonials";
import { TestimonialForm } from "@/components/admin/TestimonialForm";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return { title: t(locale, "Görüşü Düzenle", "Edit Testimonial") };
}

type Props = { params: Promise<{ id: string }> };

export default async function EditTestimonialPage({ params }: Props) {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const { id } = await params;
  const [exams, testimonial] = await Promise.all([listExamTypes(), getTestimonial(id)]);
  if (!testimonial) notFound();

  return (
    <div>
      <p className="eyebrow">{L("Yönetim", "Admin")}</p>
      <h1 className="page-title">{L("Görüşü Düzenle", "Edit testimonial")}</h1>
      <div className="mt-8 max-w-2xl">
        <TestimonialForm exams={exams} testimonial={testimonial} action={updateTestimonialAction.bind(null, id)} />
      </div>
    </div>
  );
}
