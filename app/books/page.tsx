import { PageHero } from "@/components/ui/PageHero";
import type { Metadata } from "next";
import { listProducts } from "@/server/services/catalog.service";
import { ProductGrid } from "@/components/catalog/ProductGrid";
import { auth } from "@/auth";
import { favoriteProductIds } from "@/server/services/favorites.service";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return { title: t(locale, "Kaynaklar", "Books") };
}

export default async function BooksPage() {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const favoriteIds = await favoriteProductIds((await auth())?.user?.id);
  const products = await listProducts({ category: "BOOK" });
  return (
    <main className="inner-page mx-auto w-full max-w-[1320px] px-4 py-14 sm:px-6 lg:px-8">
      <PageHero>
        <p className="eyebrow">{L("Kaynaklar", "Resources")}</p>
        <h1 className="page-title">
          {L("Sınavınıza özel kelime kitapları ve deneme setleri", "Vocabulary books and mock sets for your exam")}
        </h1>
        <p className="page-copy">
          {L("Basılı veya dijital formatta, sınav uzmanları tarafından hazırlanan kaynaklar.", "Printed or digital resources prepared by exam experts.")}
        </p>
      </PageHero>
      <div className="mt-10">
        <ProductGrid favoriteIds={favoriteIds}
          products={products}
          emptyLabel={L("Kitaplar yakında eklenecek.", "Books are coming soon.")}
        />
      </div>
    </main>
  );
}
