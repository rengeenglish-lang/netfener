import type { MetadataRoute } from "next";
import { db } from "@/server/db";
import { getSiteUrl } from "@/server/env";
import { allHeadwords } from "@/lib/dictionary";
import { termSlug } from "@/lib/dictionary/text";
import { LEVELS } from "@/content/cambridge-tests/registry";
import { hasLiveDiagnostic } from "@/lib/diagnostics/exam-family";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = getSiteUrl();

  const [examTypes, products, blogPosts] = await Promise.all([
    db.examType.findMany({ where: { active: true, code: { not: "ESOL" } }, select: { slug: true, code: true } }),
    db.product.findMany({ where: { isPublished: true, category: { not: "PLAN" } }, select: { slug: true, category: true, updatedAt: true } }),
    db.blogPost.findMany({ where: { status: "PUBLISHED" }, select: { slug: true, publishedAt: true, updatedAt: true } }),
  ]);

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${base}/` },
    { url: `${base}/exams` },
    { url: `${base}/books` },
    { url: `${base}/blog` },
    { url: `${base}/tools` },
    { url: `${base}/group-lessons` },
    { url: `${base}/konu-anlatim` },
    { url: `${base}/about` },
    { url: `${base}/yardim` },
    { url: `${base}/planlar` },
    { url: `${base}/kocluk` },
    { url: `${base}/yorumlar` },
    { url: `${base}/legal/iade-politikasi` },
    { url: `${base}/legal/kullanim-kosullari` },
    { url: `${base}/grammar` },
    { url: `${base}/campaigns` },
    { url: `${base}/ielts/testler` },
    { url: `${base}/toefl/testler` },
    { url: `${base}/denemeler` },
    { url: `${base}/esol` },
    ...LEVELS.map((level) => ({ url: `${base}/esol/${level.id}` })),
    { url: `${base}/sozluk` },
    { url: `${base}/ingilizce-pratik` },
    { url: `${base}/thesaurus` },
    // Free level tests, open without an account.
    { url: `${base}/seviye-testi` },
    { url: `${base}/seviye-testi/genel-ingilizce` },
    ...examTypes.filter((e) => hasLiveDiagnostic(e.code)).map((e) => ({ url: `${base}/seviye-testi/${e.slug}` })),
  ];

  // Every English headword has its own "… ne demek?" page.
  const dictionaryRoutes: MetadataRoute.Sitemap = allHeadwords().map((w) => ({ url: `${base}/sozluk/${encodeURIComponent(termSlug(w))}` }));

  // Each exam is its own subsite; its public sections are listed too (İlerleme is personal and noindex).
  const examRoutes: MetadataRoute.Sitemap = examTypes.flatMap((exam) =>
    ["", "/konular", "/pratik", "/denemeler", "/kaynaklar", "/canli-dersler"].map((path) => ({ url: `${base}/exams/${exam.slug}${path}` })),
  );

  const productRoutes: MetadataRoute.Sitemap = products.map((product) => ({
    url: `${base}${product.category === "BOOK" ? "/books/" : "/packages/"}${product.slug}`,
    lastModified: product.updatedAt,
  }));

  const blogRoutes: MetadataRoute.Sitemap = blogPosts.map((post) => ({
    url: `${base}/blog/${post.slug}`,
    lastModified: post.updatedAt ?? post.publishedAt ?? undefined,
  }));

  examRoutes.push({ url: `${base}/exams/yokdil` });
  return [...staticRoutes, ...examRoutes, ...productRoutes, ...blogRoutes, ...dictionaryRoutes];
}
