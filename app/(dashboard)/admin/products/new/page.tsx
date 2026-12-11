import type { Metadata } from "next";
import { listExamTypes } from "@/server/services/catalog.service";
import { createProductAction } from "@/app/actions/admin-products";
import { ProductForm } from "@/components/admin/ProductForm";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return { title: t(locale, "Yeni Ürün", "New Product") };
}

export default async function NewProductPage() {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const exams = await listExamTypes();
  return (
    <div>
      <p className="eyebrow">{L("Yönetim", "Admin")}</p>
      <h1 className="page-title">{L("Yeni Ürün", "New product")}</h1>
      <p className="page-copy">{L("Kaydettikten sonra kurs kategorisi seçtiyseniz ders modüllerini ve canlı dersleri ekleyebileceğiniz sayfaya yönlendirileceksiniz.", "After saving, if you chose a course category you'll be taken to the page where you can add lesson modules and live lessons.")}</p>
      <div className="mt-8 max-w-3xl">
        <ProductForm exams={exams} product={null} action={createProductAction} />
      </div>
    </div>
  );
}
