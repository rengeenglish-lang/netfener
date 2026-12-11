import { ProductCard } from "@/components/catalog/ProductCard";
import { getLocale } from "@/lib/i18n-server";

type ProductCardData = Parameters<typeof ProductCard>[0]["product"];

export async function ProductGrid({ products, emptyLabel, favoriteIds = new Set<string>() }: { products: ProductCardData[]; emptyLabel?: string; favoriteIds?: Set<string> }) {
  if (products.length === 0) {
    return <div className="rounded-2xl border border-dashed border-[color:var(--border-strong)] bg-white/60 px-5 py-10 text-center text-[color:var(--muted)]">{emptyLabel ?? ((await getLocale()) === "en" ? "There are no products in this category yet." : "Bu kategoride henüz ürün bulunmuyor.")}</div>;
  }
  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {products.map((product) => (
        <ProductCard key={product.slug} product={product} isFavorite={favoriteIds.has(product.id)} />
      ))}
    </div>
  );
}
