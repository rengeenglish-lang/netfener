import type { Metadata } from "next";
import { db } from "@/server/db";
import { countPendingSubmissions } from "@/server/services/submissions.service";
import { countPendingDiagnosticResponses } from "@/server/services/admin-diagnostic-grading.service";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return { title: t(locale, "Yönetim Paneli", "Admin Panel") };
}

export default async function AdminOverviewPage() {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const [orderCount, newLeadCount, productCount, pendingSubmissionCount, pendingDiagnosticCount] = await Promise.all([
    db.order.count(),
    db.callbackRequest.count({ where: { status: "NEW" } }),
    db.product.count({ where: { isPublished: true } }),
    countPendingSubmissions(),
    countPendingDiagnosticResponses(),
  ]);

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
    </div>
  );
}
