import Link from "next/link";
import type { Metadata } from "next";
import { listTestimonialsForAdmin } from "@/server/services/admin-testimonials.service";
import { deleteTestimonialAction } from "@/app/actions/admin-testimonials";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return { title: t(locale, "Katılımcı Görüşleri", "Testimonials") };
}

export default async function AdminTestimonialsPage() {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const testimonials = await listTestimonialsForAdmin();

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="eyebrow">{L("Yönetim", "Admin")}</p>
          <h1 className="page-title">{L("Katılımcı Görüşleri", "Testimonials")}</h1>
        </div>
        <Link href="/admin/testimonials/new" className="primary-button">{L("Yeni Görüş Ekle", "Add testimonial")}</Link>
      </div>
      <div className="dashboard-panel mt-8 overflow-x-auto">
        <table className="dashboard-table">
          <thead>
            <tr><th>{L("Öğrenci", "Student")}</th><th>{L("Sınav", "Exam")}</th><th>{L("Sonuç", "Result")}</th><th>{L("Durum", "Status")}</th><th></th></tr>
          </thead>
          <tbody>
            {testimonials.map((testimonial) => (
              <tr key={testimonial.id}>
                <td className="max-w-xs font-bold text-[color:var(--foreground)]">{testimonial.studentName}</td>
                <td>{testimonial.examType?.name ?? "—"}</td>
                <td>{testimonial.resultSummary ?? "—"}</td>
                <td>{testimonial.isPublished ? L("Yayında", "Published") : L("Taslak", "Draft")}{testimonial.isFeatured ? L(" · Öne Çıkan", " · Featured") : ""}</td>
                <td className="whitespace-nowrap">
                  <Link href={`/admin/testimonials/${testimonial.id}`} className="ghost-button">{L("Düzenle", "Edit")}</Link>
                  <form action={async () => { "use server"; await deleteTestimonialAction(testimonial.id); }} className="inline">
                    <button type="submit" className="ghost-button text-[color:var(--danger)]">{L("Sil", "Delete")}</button>
                  </form>
                </td>
              </tr>
            ))}
            {testimonials.length === 0 ? (
              <tr><td colSpan={5} className="py-8 text-center text-slate-400">{L("Henüz görüş eklenmedi.", "No testimonials added yet.")}</td></tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
