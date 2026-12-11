import Link from "next/link";
import type { Metadata } from "next";
import { listProductsForAdmin } from "@/server/services/admin-products.service";
import { togglePublishAction } from "@/app/actions/admin-products";
import { formatTRY } from "@/lib/pricing";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return { title: t(locale, "Ürünler", "Products") };
}

const CATEGORY_LABEL_EN: Record<string, string> = { PREP_GROUP: "Prep group", MOCK_CAMP: "Question & mock camp", STUDY_PACKAGE: "Study package", TRANSLATION_SUPPORT: "Academic translation", PLAN: "Mock exam plan", BOOK: "Book" };

const CATEGORY_LABEL: Record<string, string> = {
  PREP_GROUP: "Hazırlık Grubu",
  MOCK_CAMP: "Soru & Deneme Kampı",
  STUDY_PACKAGE: "Çalışma Paketi",
  TRANSLATION_SUPPORT: "Akademik Çeviri",
  PLAN: "Deneme Sınavı Planı",
  BOOK: "Kitap",
};

export default async function AdminProductsPage() {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const products = await listProductsForAdmin();

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="eyebrow">{L("Yönetim", "Admin")}</p>
          <h1 className="page-title">{L("Ürünler", "Products")}</h1>
        </div>
        <Link href="/admin/products/new" className="primary-button">{L("Yeni Ürün", "New product")}</Link>
      </div>
      <div className="dashboard-panel mt-8 overflow-x-auto">
        <table className="dashboard-table">
          <thead>
            <tr><th>{L("Ürün", "Product")}</th><th>{L("Kategori", "Category")}</th><th>{L("Sınav", "Exam")}</th><th>{L("Fiyat", "Price")}</th><th>{L("Durum", "Status")}</th><th></th></tr>
          </thead>
          <tbody>
            {products.map((product) => (
              <tr key={product.id}>
                <td className="font-bold text-[color:var(--foreground)]">{product.title}</td>
                <td>{(locale === "en" ? CATEGORY_LABEL_EN : CATEGORY_LABEL)[product.category] ?? product.category}</td>
                <td>{product.examType?.name ?? "—"}</td>
                <td>{formatTRY(String(product.salePrice))}</td>
                <td>{product.isPublished ? L("Yayında", "Published") : L("Taslak", "Draft")}</td>
                <td className="whitespace-nowrap">
                  <Link href={`/admin/products/${product.id}`} className="ghost-button">{L("Düzenle", "Edit")}</Link>
                  <form action={async () => { "use server"; await togglePublishAction(product.id); }} className="inline">
                    <button type="submit" className="ghost-button">{product.isPublished ? L("Yayından Kaldır", "Unpublish") : L("Yayınla", "Publish")}</button>
                  </form>
                </td>
              </tr>
            ))}
            {products.length === 0 ? (
              <tr><td colSpan={6} className="py-8 text-center text-slate-400">{L("Henüz ürün eklenmedi.", "No products added yet.")}</td></tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
