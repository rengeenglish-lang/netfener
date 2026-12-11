import type { Metadata } from "next";
import { requireStaff } from "@/server/auth/context";
import { db } from "@/server/db";
import { ResourceForm } from "@/components/admin/ResourceForm";
import { deleteResourceAction } from "@/app/actions/admin-resources";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return { title: t(locale, "Kaynaklar", "Resources") };
}

const KIND_LABEL: Record<string, string> = { E_BOOK: "E-Kitaplar", TOPIC: "Konu Konu", PDF_MOCK: "PDF Denemeler" };
const KIND_LABEL_EN: Record<string, string> = { E_BOOK: "E-books", TOPIC: "Topic by topic", PDF_MOCK: "PDF mocks" };

export default async function AdminResourcesPage() {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  await requireStaff();
  const [exams, resources] = await Promise.all([
    db.examType.findMany({ where: { active: true }, orderBy: { displayOrder: "asc" } }),
    db.freeResource.findMany({ include: { examType: true }, orderBy: { createdAt: "desc" } }),
  ]);
  return (
    <div className="mx-auto w-full max-w-4xl space-y-8 px-4 py-10 sm:px-6">
      <div>
        <p className="eyebrow">{L("Yönetim", "Admin")}</p>
        <h1 className="page-title">{L("Kaynaklar", "Resources")}</h1>
        <p className="page-copy">
          {L("Ücretsiz PDF ve dosyaları Kaynaklar sayfasındaki E-Kitaplar, Konu Konu ve PDF Denemeler bölümlerine ekleyin. Satışa sunulan e-kitaplar Ürünler bölümünden (Kitap kategorisi) yönetilir.", "Add free PDFs and files to the E-books, Topic by Topic and PDF Mocks sections of the Resources page. E-books for sale are managed under Products (Book category).")}
        </p>
      </div>
      <ResourceForm exams={exams.map((e) => ({ id: e.id, name: e.name }))} />
      <ul className="divide-y divide-[color:var(--border)] rounded-2xl border border-[color:var(--border)] bg-white">
        {resources.map((r) => (
          <li key={r.id} className="flex flex-wrap items-center justify-between gap-3 p-4 text-sm">
            <div>
              <p className="font-bold">{r.title}</p>
              <p className="text-xs text-[color:var(--muted)]">{r.examType?.name ?? L("Genel", "General")} · {r.kind ? (locale === "en" ? KIND_LABEL_EN[r.kind] : KIND_LABEL[r.kind]) : L("E-Kitaplar (varsayılan)", "E-books (default)")} · {r.fileUrl}</p>
            </div>
            <form action={deleteResourceAction.bind(null, r.id)}>
              <button type="submit" className="ghost-button text-xs text-red-700">Sil</button>
            </form>
          </li>
        ))}
        {resources.length === 0 ? <li className="p-4 text-sm text-[color:var(--muted)]">{L("Henüz kaynak yok.", "No resources yet.")}</li> : null}
      </ul>
    </div>
  );
}
