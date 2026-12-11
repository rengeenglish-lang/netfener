import type { Metadata } from "next";
import { listBlogCategories } from "@/server/services/admin-blog.service";
import { createBlogPostAction } from "@/app/actions/admin-blog";
import { BlogPostForm } from "@/components/admin/BlogPostForm";
import { QuickAddCategory } from "@/components/admin/QuickAddCategory";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return { title: t(locale, "Yeni Yazı", "New Post") };
}

export default async function NewBlogPostPage() {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const categories = await listBlogCategories();
  return (
    <div>
      <p className="eyebrow">{L("Yönetim", "Admin")}</p>
      <h1 className="page-title">{L("Yeni Blog Yazısı", "New blog post")}</h1>
      <QuickAddCategory />
      <div className="mt-6 max-w-3xl">
        <BlogPostForm categories={categories} post={null} action={createBlogPostAction} />
      </div>
    </div>
  );
}
