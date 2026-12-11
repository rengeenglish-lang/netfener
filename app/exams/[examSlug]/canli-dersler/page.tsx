import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { auth } from "@/auth";
import { listProducts } from "@/server/services/catalog.service";
import { favoriteProductIds } from "@/server/services/favorites.service";
import { getSubsiteExam } from "@/server/services/exam-subsite.service";
import { subsiteHref } from "@/lib/exam-subsite";
import { examGroupHref } from "@/lib/platform";
import { ProductGrid } from "@/components/catalog/ProductGrid";
import { SubsiteHeader } from "@/components/exams/subsite/SubsiteUi";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

type Props = { params: Promise<{ examSlug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const exam = await getSubsiteExam((await params).examSlug);
  return exam ? { title: L(`${exam.name} Canlı Grup Dersleri`, `${exam.name} Live Group Lessons`), alternates: { canonical: subsiteHref(exam.slug, "canli-dersler") } } : { title: L("Sınav Bulunamadı", "Exam not found") };
}

export default async function ExamGroupsPage({ params }: Props) {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const exam = await getSubsiteExam((await params).examSlug);
  if (!exam) notFound();
  const [groups, favoriteIds] = await Promise.all([
    listProducts({ examTypeId: exam.id, category: "PREP_GROUP" }),
    favoriteProductIds((await auth())?.user?.id),
  ]);
  const umbrella = exam.code.startsWith("YOKDIL") ? "yokdil" : exam.slug;
  return (
    <>
      <SubsiteHeader eyebrow={L("Canlı dersler", "Live lessons")} title={L(`${exam.name} grup dersleri`, `${exam.name} group lessons`)} copy={L("Küçük gruplarda, eğitmenle programlı ve canlı ilerle.", "Progress live, on a schedule, with a teacher in small groups.")}>
        <Link href={examGroupHref(umbrella)} className="secondary-button">{L("Haftalık ders takvimi", "Weekly timetable")}</Link>
      </SubsiteHeader>
      <ProductGrid favoriteIds={favoriteIds} products={groups} emptyLabel={L(`${exam.name} için açık grup şu an yok. Haftalık takvimden yeni grupları takip edebilirsin.`, `There is no open ${exam.name} group right now. Follow new groups in the weekly timetable.`)} />
    </>
  );
}
