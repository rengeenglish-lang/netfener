import type { Metadata } from "next";
import { db } from "@/server/db";
import { countPendingSubmissions } from "@/server/services/submissions.service";
import { countPendingDiagnosticResponses } from "@/server/services/admin-diagnostic-grading.service";
import Link from "next/link";
import { KeyRound, Upload } from "lucide-react";
import { getAuthContext } from "@/server/auth/context";
import { countUnreadNotifications } from "@/server/services/notifications.service";
import { AdminCards } from "@/components/admin/AdminCards";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return { title: t(locale, "Yönetim Paneli", "Admin Panel") };
}

export default async function AdminOverviewPage() {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const viewer = await getAuthContext();
  const owner = viewer?.role === "SUPER_ADMIN";
  const [orderCount, newLeadCount, productCount, pendingSubmissionCount, pendingDiagnosticCount] = await Promise.all([
    db.order.count(),
    db.callbackRequest.count({ where: { status: "NEW" } }),
    db.product.count({ where: { isPublished: true } }),
    countPendingSubmissions(),
    countPendingDiagnosticResponses(),
  ]);

  // Waiting items on the cards view's link cards (Super Admin only).
  const counts: Record<string, number> = {};
  if (owner && viewer) {
    const [notifications, applications, reviews, suggestions, apMarking] = await Promise.all([
      countUnreadNotifications(viewer.id).catch(() => 0),
      db.teacherApplication.count({ where: { status: "PENDING" } }),
      db.siteReview.count({ where: { status: "PENDING" } }),
      db.suggestion.count({ where: { readAt: null } }),
      db.apAttempt.count({ where: { status: "SUBMITTED" } }),
    ]);
    Object.assign(counts, {
      "/dashboard/notifications": notifications, "/admin/ogretmen-basvurulari": applications, "/admin/yorumlar": reviews,
      "/admin/oneriler": suggestions, "/admin/leads": newLeadCount, "/admin/submissions": pendingSubmissionCount,
      "/admin/diagnostik/degerlendirmeler": pendingDiagnosticCount, "/admin/ap/degerlendirme": apMarking,
    });
  }

  const metrics = [
    { label: L("Toplam Sipariş", "Total orders"), value: orderCount },
    { label: L("Yayında Ürün", "Live products"), value: productCount },
    { label: L("Yeni Talep", "New requests"), value: newLeadCount },
    { label: L("Bekleyen Değerlendirme", "Awaiting marking"), value: pendingSubmissionCount + pendingDiagnosticCount },
  ];

  return (
    <div>
      <p className="eyebrow">{L("Yönetim Paneli", "Admin Panel")}</p>
      <h1 className="page-title">{L("Genel Bakış", "Overview")}</h1>
      <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {metrics.map((metric) => (
          <div key={metric.label} className="rounded-2xl border border-[color:var(--border)] bg-white p-5">
            <p className="text-3xl font-extrabold text-[color:var(--brand)]">{metric.value}</p>
            <p className="mt-1 text-sm font-semibold text-[color:var(--muted)]">{metric.label}</p>
          </div>
        ))}
      </div>
      {owner ? <AdminCards counts={counts} /> : null}
      {owner ? (
        <section className="mt-10">
          <h2 className="text-lg font-extrabold">{L("Süper yönetici araçları", "Super Admin tools")}</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {[
              { href: "/admin/ap/okul-listesi", icon: Upload, title: L("Okul listesinden sınıf oluştur", "Make a class from a school list"), text: L("Okulun öğrenci listesini (CSV) yükleyin; seçtiğiniz gruptaki öğrencilere giriş kodu ve ilk şifre verilir, hepsi sizin AP kursunuza eklenir. PDF listesi indirilir.", "Upload the school's student list (CSV); students in the chosen group get a login ID and first password and join your AP course. Download the PDF list.") },
              { href: "/admin/kod-hesaplari", icon: KeyRound, title: L("Kodlu hesap oluştur", "Create a code account"), text: L("E-posta ve şifre olmadan yalnızca kodla giriş yapan öğrenci veya öğretmen hesabı (BookR Class gibi). Kodu yalnızca siz değiştirebilirsiniz.", "A student or teacher account that signs in with a code only, without email or password (like BookR Class). Only you can change the code.") },
            ].map((tool) => (
              <Link key={tool.href} href={tool.href} className="group flex gap-4 rounded-2xl border border-[color:var(--border)] bg-white p-5 transition hover:border-[color:var(--brand)] hover:shadow-md">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-[color:var(--brand)] text-white"><tool.icon size={22} aria-hidden="true" /></span>
                <span>
                  <span className="block font-bold text-[color:var(--foreground)] group-hover:text-[color:var(--brand)]">{tool.title} →</span>
                  <span className="mt-1 block text-sm text-[color:var(--muted)]">{tool.text}</span>
                </span>
              </Link>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
