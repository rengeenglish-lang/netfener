import { countryName } from "@/lib/geo";
import { isAdmin } from "@/lib/roles";
import Link from "next/link";
import type { Metadata } from "next";
import { listStudentsForAdmin } from "@/server/services/admin-students.service";
import { intlLocale, t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";
import { getAuthContext } from "@/server/auth/context";
import { db } from "@/server/db";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return { title: t(locale, "Öğrenciler", "Students") };
}

export default async function AdminStudentsPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const { q } = await searchParams;
  const [students, viewer] = await Promise.all([listStudentsForAdmin(q), getAuthContext()]);
  const isAdministrator = isAdmin(viewer?.role);
  const lastSeen = isAdministrator && students.length
    ? new Map((await db.userVisit.groupBy({ by: ["userId"], where: { userId: { in: students.map((student) => student.id) } }, _max: { lastSeen: true } })).map((row) => [row.userId, row._max.lastSeen]))
    : new Map<string, Date | null>();
  const format = new Intl.DateTimeFormat(intlLocale(locale), { dateStyle: "medium" });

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
            <tr><th>{L("Ad Soyad", "Full name")}</th><th>{L("E-posta", "Email")}</th><th>{L("Konum", "Location")}</th><th>{L("Kayıt Tarihi", "Joined")}</th>{isAdministrator ? <th>{L("Son ziyaret", "Last visit")}</th> : null}<th></th></tr>
          </thead>
          <tbody>
            {students.map((student) => (
              <tr key={student.id}>
                <td className="font-bold text-[color:var(--foreground)]">{student.name}</td>
                <td>{student.email}</td>
                <td>{[student.city, countryName(student.country, locale)].filter(Boolean).join(", ") || "—"}</td>
                <td>{format.format(student.createdAt)}</td>
                {isAdministrator ? <td>{lastSeen.get(student.id) ? format.format(lastSeen.get(student.id)!) : "—"}</td> : null}
                <td className="whitespace-nowrap">
                  <Link href={`/admin/students/${student.id}`} className="ghost-button">{L("Görüntüle", "View")}</Link>
                  {isAdministrator ? <Link href={`/admin/students/${student.id}#activity`} className="ghost-button ml-2">{L("Etkinlik raporu", "Activity report")}</Link> : null}
                  <Link href={`/admin/mesajlar?student=${student.id}`} className="ghost-button ml-2">{L("Mesaj gönder", "Send message")}</Link>
                </td>
              </tr>
            ))}
            {students.length === 0 ? (
              <tr><td colSpan={isAdministrator ? 6 : 5} className="py-8 text-center text-slate-400">{L("Öğrenci bulunamadı.", "No students found.")}</td></tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
