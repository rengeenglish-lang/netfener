import Link from "next/link";
import type { Metadata } from "next";
import { listBlogPostsForAdmin } from "@/server/services/admin-blog.service";
import { deleteBlogPostAction } from "@/app/actions/admin-blog";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export const metadata: Metadata = { title: "Blog" };

export default async function AdminBlogPage() {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const posts = await listBlogPostsForAdmin();

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="eyebrow">{L("Yönetim", "Admin")}</p>
          <h1 className="page-title">{L("Blog Yazıları", "Blog posts")}</h1>
        </div>
        <Link href="/admin/blog/new" className="primary-button">{L("Yeni Yazı", "New post")}</Link>
      </div>
      <div className="dashboard-panel mt-8 overflow-x-auto">
        <table className="dashboard-table">
          <thead>
            <tr><th>{L("Başlık", "Title")}</th><th>{L("Kategori", "Category")}</th><th>{L("Durum", "Status")}</th><th></th></tr>
          </thead>
          <tbody>
            {posts.map((post) => (
              <tr key={post.id}>
                <td className="max-w-sm font-bold text-[color:var(--foreground)]">{post.title}</td>
                <td>{post.category?.name ?? "—"}</td>
                <td>{post.status === "PUBLISHED" ? L("Yayında", "Published") : L("Taslak", "Draft")}</td>
                <td className="whitespace-nowrap">
                  <Link href={`/admin/blog/${post.id}`} className="ghost-button">{L("Düzenle", "Edit")}</Link>
                  <form action={async () => { "use server"; await deleteBlogPostAction(post.id); }} className="inline">
                    <button type="submit" className="ghost-button text-[color:var(--danger)]">Sil</button>
                  </form>
                </td>
              </tr>
            ))}
            {posts.length === 0 ? (
              <tr><td colSpan={4} className="py-8 text-center text-slate-400">{L("Henüz yazı eklenmedi.", "No posts added yet.")}</td></tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
