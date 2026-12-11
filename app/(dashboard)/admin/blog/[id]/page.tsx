import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { listBlogCategories, getBlogPost } from "@/server/services/admin-blog.service";
import { updateBlogPostAction } from "@/app/actions/admin-blog";
import { BlogPostForm } from "@/components/admin/BlogPostForm";
import { QuickAddCategory } from "@/components/admin/QuickAddCategory";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return { title: t(locale, "Yazıyı Düzenle", "Edit Post") };
}

type Props = { params: Promise<{ id: string }> };

export default async function EditBlogPostPage({ params }: Props) {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const { id } = await params;
  const [categories, post] = await Promise.all([listBlogCategories(), getBlogPost(id)]);
  if (!post) notFound();

  return (
    <div>
      <p className="eyebrow">{L("Yönetim", "Admin")}</p>
      <h1 className="page-title">{L("Yazıyı Düzenle", "Edit post")}</h1>
      <QuickAddCategory />
      <div className="mt-6 max-w-3xl">
        <BlogPostForm categories={categories} post={post} action={updateBlogPostAction.bind(null, id)} />
      </div>
    </div>
  );
}
