import { PageHero } from "@/components/ui/PageHero";
import Link from "next/link";
import type { Metadata } from "next";
import { db } from "@/server/db";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return { title: t(locale, "İngilizce Gramer", "English Grammar") };
}

export default async function GrammarPage() {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const category = await db.blogCategory.findUnique({
    where: { slug: "ingilizce-gramer" },
  });
  const posts = category
    ? await db.blogPost.findMany({
        where: { categoryId: category.id, status: "PUBLISHED" },
        orderBy: { publishedAt: "desc" },
      })
    : [];

  return (
    <main className="inner-page mx-auto w-full max-w-[1320px] px-4 py-14 sm:px-6 lg:px-8">
      <PageHero>
        <p className="eyebrow">{L("İngilizce Gramer", "English Grammar")}</p>
        <h1 className="page-title">{L("Gramer ve Konu Anlatımı", "Grammar and Lessons")}</h1>
        <p className="page-copy">
          {L("Sınav hazırlığına destek olacak gramer konularını ve kullanım örneklerini burada bulabilirsin.", "Here you can find grammar topics and usage examples to support your exam preparation.")}
        </p>
      </PageHero>
      <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {posts.map((post) => (
          <Link
            key={post.id}
            href={`/blog/${post.slug}`}
            className="panel flex flex-col gap-3 transition hover:-translate-y-1"
          >
            <h2 className="text-lg font-extrabold leading-snug text-[color:var(--foreground)]">
              {post.title}
            </h2>
            <p className="text-sm leading-6 text-[color:var(--muted)]">
              {post.excerpt}
            </p>
            <span className="mt-auto text-sm font-bold text-[color:var(--accent-strong)]">
              {L("Devamını Oku →", "Read more →")}
            </span>
          </Link>
        ))}
        {posts.length === 0 ? (
          <p className="text-[color:var(--muted)]">
            {L("Gramer konuları yakında eklenecek.", "Grammar topics are coming soon.")}
          </p>
        ) : null}
      </div>
    </main>
  );
}
