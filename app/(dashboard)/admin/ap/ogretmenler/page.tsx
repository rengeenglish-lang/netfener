import type { Metadata } from "next";
import Link from "next/link";
import { requireApAdmin } from "@/server/auth/context";
import { listApTeachers, PASSWORD_MIN } from "@/server/services/ap-teachers.service";
import { listSubjects } from "@/server/services/ap.service";
import { addApTeacherAction, revokeApTeacherAction } from "@/app/actions/ap-admin";
import { FlashMessage } from "@/components/ap/ApNotice";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return { title: t(locale, "AP öğretmenleri", "AP teachers") };
}

/** AP admins add and revoke AP teachers (only teachers working in AP). */
export default async function ApTeachersPage({ searchParams }: { searchParams: Promise<{ ok?: string; hata?: string }> }) {
  const user = await requireApAdmin();
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const [{ ok, hata }, teachers, subjects] = await Promise.all([searchParams, listApTeachers(user), listSubjects()]);
  const date = (d: Date) => d.toLocaleDateString(locale === "tr" ? "tr-TR" : "en-GB", { timeZone: "Europe/Istanbul" });
  return (
    <main lang={locale} className="space-y-6">
      <Link href="/admin/ap" className="text-sm font-bold underline">{L("← AP denemeleri", "← AP mocks")}</Link>
      <section className="dashboard-panel">
        <h1 className="page-title">{L("AP öğretmenleri", "AP teachers")}</h1>
        <p className="page-copy mt-1">{L("AP dersi eklemiş ya da AP denemesi yazmış öğretmenler. Burada AP öğretmeni ekleyebilir veya AP öğretmenliğini kaldırabilirsiniz; Netfener’in diğer bölümlerindeki öğretmenlik etkilenmez.", "Teachers who have added an AP subject or written an AP mock. You can add an AP teacher here or revoke AP teaching; teaching elsewhere on Netfener is not affected.")}</p>
      </section>
      <FlashMessage ok={ok} error={hata} />
      <section className="dashboard-panel">
        <h2 className="text-lg font-black">{L("AP öğretmeni ekle", "Add an AP teacher")}</h2>
        <p className="mt-1 text-sm text-[color:var(--muted)]">{L("E-posta zaten kayıtlıysa o hesap öğretmen yapılır. Değilse yeni hesap açılır; şifreyi kişiye kendiniz iletin.", "If the email already has an account, it becomes a teacher. Otherwise a new account is made; give the person the password yourself.")}</p>
        <form action={addApTeacherAction} className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
          <label className="font-bold">{L("E-posta", "Email")}<input type="email" name="email" required className="auth-input mt-1 font-normal" /></label>
          <label className="font-bold">{L("Ad soyad (yeni hesap)", "Full name (new account)")}<input name="name" maxLength={120} className="auth-input mt-1 font-normal" /></label>
          <label className="font-bold sm:col-span-2">{L(`Şifre (yeni hesap, en az ${PASSWORD_MIN} karakter)`, `Password (new account, at least ${PASSWORD_MIN} characters)`)}<input name="password" type="text" autoComplete="off" minLength={PASSWORD_MIN} maxLength={128} className="auth-input mt-1 font-normal" /></label>
          <fieldset className="sm:col-span-2">
            <legend className="font-bold">{L("AP dersleri", "AP subjects")}</legend>
            <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1">
              {subjects.map((s) => <label key={s.id} className="flex items-center gap-1.5"><input type="checkbox" name="subjectId" value={s.id} /> {s.name}</label>)}
            </div>
          </fieldset>
          <button type="submit" className="primary-button w-fit">{L("Öğretmen ekle", "Add teacher")}</button>
        </form>
      </section>
      <section className="dashboard-panel overflow-x-auto">
        {teachers.length ? (
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="text-xs text-[color:var(--muted)]"><tr><th className="py-2">{L("Öğretmen", "Teacher")}</th><th>{L("AP dersleri", "AP subjects")}</th><th>{L("Denemeler", "Mocks")}</th><th>{L("Eklendi", "Added")}</th><th /></tr></thead>
            <tbody>
              {teachers.map((r) => (
                <tr key={r.id} className="border-t border-[color:var(--border)] align-top">
                  <td className="py-2.5"><span className="font-bold">{r.name}</span>{r.isActive ? "" : L(" (pasif)", " (inactive)")}<span className="block text-xs text-[color:var(--muted)]">{r.email}</span></td>
                  <td className="py-2.5">{r.subjects.join(", ") || "—"}</td>
                  <td className="py-2.5">{r.mocks}</td>
                  <td className="py-2.5">{date(r.createdAt)}</td>
                  <td className="py-2.5 text-right"><form action={revokeApTeacherAction.bind(null, r.id)}><button type="submit" className="text-xs font-bold text-red-700 underline">{L("AP öğretmenliğini kaldır", "Revoke AP teaching")}</button></form></td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="text-sm text-[color:var(--muted)]">{L("Henüz AP öğretmeni yok.", "No AP teachers yet.")}</p>
        )}
      </section>
    </main>
  );
}
