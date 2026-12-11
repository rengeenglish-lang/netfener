import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { auth } from "@/auth";
import { listProducts } from "@/server/services/catalog.service";
import { favoriteProductIds } from "@/server/services/favorites.service";
import { getSubsiteExam } from "@/server/services/exam-subsite.service";
import { subsiteHref } from "@/lib/exam-subsite";
import { ProductGrid } from "@/components/catalog/ProductGrid";
import { SectionLabel, SubsiteHeader } from "@/components/exams/subsite/SubsiteUi";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

type Props = { params: Promise<{ examSlug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const exam = await getSubsiteExam((await params).examSlug);
  return exam ? { title: L(`${exam.name} Kitap ve Kaynaklar`, `${exam.name} Books and Resources`), alternates: { canonical: subsiteHref(exam.slug, "kaynaklar") } } : { title: L("Sınav Bulunamadı", "Exam not found") };
}

export default async function ExamResourcesPage({ params }: Props) {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const exam = await getSubsiteExam((await params).examSlug);
  if (!exam) notFound();
  const [books, packages, favoriteIds] = await Promise.all([
    listProducts({ examTypeId: exam.id, category: "BOOK" }),
    listProducts({ examTypeId: exam.id, category: "STUDY_PACKAGE" }),
    favoriteProductIds((await auth())?.user?.id),
  ]);
  return (
    <>
      <SubsiteHeader eyebrow={L("Kaynaklar", "Resources")} title={L(`${exam.name} kitap ve kaynakları`, `${exam.name} books and resources`)} copy={L("Yalnızca bu sınav için hazırlanmış kitaplar ve çalışma paketleri.", "Books and study packs made just for this exam.")} />
      <SectionLabel>Kitaplar</SectionLabel>
      <ProductGrid favoriteIds={favoriteIds} products={books} emptyLabel={L(`${exam.name} kitapları yakında eklenecek.`, `${exam.name} books are coming soon.`)} />
      <SectionLabel>{L("Çalışma paketleri", "Study packs")}</SectionLabel>
      <ProductGrid favoriteIds={favoriteIds} products={packages} emptyLabel={L(`${exam.name} çalışma paketleri yakında eklenecek.`, `${exam.name} study packs are coming soon.`)} />
    </>
  );
}
