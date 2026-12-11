import Link from "next/link";
import type { Metadata } from "next";
import { listStudentsForAdmin } from "@/server/services/admin-students.service";
import { intlLocale, t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return { title: t(locale, "Öğrenciler", "Students") };
}

export default async function AdminStudentsPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const { q } = await searchParams;
  const students = await listStudentsForAdmin(q);

  return (
    <div>
      <p className="eyebrow">{L("Yönetim", "Admin")}</p>
      <h1 className="page-title">{L("Öğrenciler", "Students")}</h1>

      <form className="mt-6 max-w-sm">
        <input type="search" name="q" defaultValue={q ?? ""} placeholder={L("İsim veya e-posta ara…", "Search name or email…")} className="auth-input" />
      </form>

      <div className="dashboard-panel mt-6 overflow-x-auto">
        <table className="dashboard-table">
          <thead>
            <tr><th>{L("Ad Soyad", "Full name")}</th><th>{L("E-posta", "Email")}</th><th>{L("Kayıt Tarihi", "Joined")}</th><th></th></tr>
          </thead>
          <tbody>
            {students.map((student) => (
              <tr key={student.id}>
                <td className="font-bold text-[color:var(--foreground)]">{student.name}</td>
                <td>{student.email}</td>
                <td>{new Intl.DateTimeFormat(intlLocale(locale), { dateStyle: "medium" }).format(student.createdAt)}</td>
                <td><Link href={`/admin/students/${student.id}`} className="ghost-button">{L("Görüntüle", "View")}</Link></td>
              </tr>
            ))}
            {students.length === 0 ? (
              <tr><td colSpan={4} className="py-8 text-center text-slate-400">{L("Öğrenci bulunamadı.", "No students found.")}</td></tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
