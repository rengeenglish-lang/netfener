import { PageHero } from "@/components/ui/PageHero";
import type { Metadata } from "next";
import { listExamTypes } from "@/server/services/catalog.service";
import { db } from "@/server/db";
import { ProductGrid } from "@/components/catalog/ProductGrid";
import { auth } from "@/auth";
import { favoriteProductIds } from "@/server/services/favorites.service";
import type { ProductLevel } from "@/lib/generated/prisma/enums";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return { title: t(locale, "Rehberlik Aracı", "Guidance Tool") };
}

const GOAL_LEVELS: Record<string, ProductLevel[]> = {
  BEGINNER: ["BEGINNER_TO_ADVANCED", "JUNIOR"],
  ADVANCED: ["INTERMEDIATE_ADVANCED", "SENIOR"],
};

function fetchRecommended(examTypeId: string, levels: ProductLevel[]) {
  return db.product.findMany({
    where: { examTypeId, isPublished: true, level: { in: levels } },
    include: { examType: true },
    orderBy: [{ isFeatured: "desc" }, { displayOrder: "asc" }],
    take: 3,
  });
}

type Props = { searchParams: Promise<{ exam?: string; goal?: string }> };

export default async function GuidancePage({ searchParams }: Props) {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const favoriteIds = await favoriteProductIds((await auth())?.user?.id);
  const { exam: examId, goal } = await searchParams;
  const exams = await listExamTypes();

  let recommended: Awaited<ReturnType<typeof fetchRecommended>> = [];
  if (examId && goal)
    recommended = await fetchRecommended(examId, GOAL_LEVELS[goal] ?? []);

  return (
    <main className="inner-page mx-auto w-full max-w-[1320px] px-4 py-14 sm:px-6 lg:px-8">
      <PageHero>
        <p className="eyebrow">{L("Faydalı Araçlar", "Useful Tools")}</p>
        <h1 className="page-title">
          {L("YDS ve YÖKDİL&apos;e Hazırlananlar İçin Öneriler", "Recommendations for YDS and YÖKDİL Candidates")}
        </h1>
        <p className="page-copy">
          {L("Sınavını ve hedefini seç, sana en uygun paketi önerelim.", "Choose your exam and goal and we will suggest the package that suits you best.")}
        </p>
      </PageHero>
      <form
        method="GET"
        className="panel mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3 sm:items-end"
      >
        <div>
          <label className="label" htmlFor="exam">
            {L("Sınavın", "Your exam")}
          </label>
          <select
            id="exam"
            name="exam"
            defaultValue={examId ?? ""}
            required
            className="auth-input"
          >
            <option value="" disabled>
              {L("Seç", "Choose")}
            </option>
            {exams.map((exam) => (
              <option key={exam.id} value={exam.id}>
                {exam.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="goal">
            {L("Hedefin", "Your goal")}
          </label>
          <select
            id="goal"
            name="goal"
            defaultValue={goal ?? ""}
            required
            className="auth-input"
          >
            <option value="" disabled>
              {L("Seç", "Choose")}
            </option>
            <option value="BEGINNER">{L("Sıfırdan başlıyorum", "I’m starting from zero")}</option>
            <option value="ADVANCED">{L("Puanımı artırmak istiyorum", "I want to raise my score")}</option>
          </select>
        </div>
        <button type="submit" className="primary-button">
          {L("Önerileri Göster", "Show recommendations")}
        </button>
      </form>

      {examId && goal ? (
        <div className="mt-10">
          <p className="eyebrow mb-4">{L("Size Önerilen Paketler", "Packages for you")}</p>
          <ProductGrid favoriteIds={favoriteIds}
            products={recommended}
            emptyLabel={L("Bu kriterlere uygun bir paket bulunamadı. Tüm paketlere göz atabilirsin.", "No package matches these criteria. You can browse all packages.")}
          />
        </div>
      ) : null}
    </main>
  );
}
