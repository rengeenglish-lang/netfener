import type { Metadata } from "next";
import { requireOwner } from "@/server/auth/context";
import { listAdmins, listApTeacherCandidates, listTeachersForViewing, PASSWORD_MIN } from "@/server/services/admin-levels.service";
import { startViewAsAction } from "@/app/actions/view-as";
import { makeAdminAction, removeAdminAction, setAdminLevelAction } from "@/app/actions/admin-levels";
import { FlashMessage } from "@/components/ap/ApNotice";
import { ROLE_LABEL } from "@/lib/roles";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return { title: t(locale, "Yöneticiler", "Admins") };
}

/** Super Admin only: who runs Netfener, at which level. */
export default async function AdminsPage({ searchParams }: { searchParams: Promise<{ ok?: string; hata?: string }> }) {
  const owner = await requireOwner();
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const [{ ok, hata }, admins, teachers, allTeachers] = await Promise.all([searchParams, listAdmins(owner), listApTeacherCandidates(owner), listTeachersForViewing(owner)]);
  const label = (role: string) => t(locale, ...(ROLE_LABEL[role] ?? [role, role]));
  const levels = (
    <>
      <option value="ADMIN">{label("ADMIN")}</option>
      <option value="AP_ADMIN">{label("AP_ADMIN")}</option>
    </>
  );
  return (
    <main className="space-y-6">
      <section className="dashboard-panel">
        <p className="eyebrow">{L("Yönetim", "Admin")}</p>
        <h1 className="page-title">{L("Yöneticiler", "Admins")}</h1>
        <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-[color:var(--muted)]">
          <li><b>{label("SUPER_ADMIN")}</b>: {L("her şey; yöneticiler, ödeme ayarları, hukuki belgeler, SEO ve öneriler yalnızca sizde.", "everything; admins, payment settings, legal documents, SEO and suggestions are yours only.")}</li>
          <li><b>{label("ADMIN")}</b>: {L("bu sahip araçları dışında sitenin tamamı.", "the whole site except those owner tools.")}</li>
          <li><b>{label("AP_ADMIN")}</b>: {L("yalnızca AP bölümü: denemeleri onaylar veya reddeder, AP öğretmeni ekler veya kaldırır, öğrencileri ve sonuçları izler, duyuru gönderir. Girişte doğrudan AP yönetim paneline gider.", "the AP section only: approves or rejects mocks, adds or removes AP teachers, monitors students and results, sends notices. Goes straight to the AP admin dashboard on sign-in.")}</li>
        </ul>
      </section>
      <FlashMessage ok={ok} error={hata} />
      <section className="dashboard-panel">
        <h2 className="text-lg font-black">{L("Yönetici ekle", "Add an admin")}</h2>
        <p className="mt-1 text-sm text-[color:var(--muted)]">{L("E-posta zaten kayıtlıysa o hesap yönetici yapılır (ad ve şifre gerekmez). Değilse yeni hesap açılır; şifreyi kişiye kendiniz iletin.", "If the email already has an account, that account becomes an admin (no name or password needed). Otherwise a new account is made; give the person the password yourself.")}</p>
        <form action={makeAdminAction} className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
          <label className="font-bold sm:col-span-2">{L("AP öğretmeni seç", "Pick an AP teacher")}
            <select name="teacherEmail" defaultValue="" className="auth-input mt-1 font-normal">
              <option value="">{teachers.length ? L("— Listeden seç ya da aşağıya e-posta yaz —", "— Pick from the list, or type an email below —") : L("Henüz AP öğretmeni yok; aşağıya e-posta yaz", "No AP teachers yet; type an email below")}</option>
              {teachers.map((tc) => <option key={tc.id} value={tc.email}>{tc.name} · {tc.email}</option>)}
            </select>
          </label>
          <label className="font-bold">{L("E-posta (listede yoksa)", "Email (if not in the list)")}<input type="email" name="email" className="auth-input mt-1 font-normal" /></label>
          <label className="font-bold">{L("Seviye", "Level")}<select name="level" defaultValue="AP_ADMIN" className="auth-input mt-1 font-normal">{levels}</select></label>
          <label className="font-bold">{L("Ad soyad (yeni hesap)", "Full name (new account)")}<input name="name" maxLength={120} className="auth-input mt-1 font-normal" /></label>
          <label className="font-bold">{L(`Şifre (yeni hesap, en az ${PASSWORD_MIN} karakter)`, `Password (new account, at least ${PASSWORD_MIN} characters)`)}<input name="password" type="text" autoComplete="off" minLength={PASSWORD_MIN} maxLength={128} className="auth-input mt-1 font-normal" /></label>
          <label className="flex items-center gap-2 font-bold sm:col-span-2"><input type="checkbox" name="alsoTeaches" /> {L("Aynı zamanda öğretmen (AP panelinde öğretmen görünümüne geçebilir)", "Also a teacher (can switch to the teacher view in the AP panel)")}</label>
          <button type="submit" className="primary-button w-fit">{L("Yönetici yap", "Make admin")}</button>
        </form>
      </section>
      <section className="dashboard-panel">
        <h2 className="text-lg font-black">{L("Bir öğretmenin panelini görüntüle", "View a teacher’s panel")}</h2>
        <p className="mt-1 text-sm text-[color:var(--muted)]">{L("Öğretmenin panelini onun gördüğü gibi açar: denemeleri, öğrencileri, değerlendirme sırası, sonuçları ve bildirimleri. Yalnızca görüntülemedir; onun adına hiçbir şey kaydedilmez veya gönderilmez. 2 saat sonra ya da “Görüntülemeyi bitir” ile kapanır.", "Opens the teacher’s panel as they see it: their mocks, students, marking queue, results and notifications. View only: nothing is saved or sent in their name. It ends after 2 hours or with “Stop viewing”.")}</p>
        <form action={startViewAsAction} className="mt-3 flex flex-wrap items-end gap-3 text-sm">
          <label className="min-w-[260px] flex-1 font-bold">{L("Öğretmen", "Teacher")}
            <select name="teacherId" required defaultValue="" className="auth-input mt-1 font-normal">
              <option value="" disabled>{allTeachers.length ? L("— Öğretmen seç —", "— Choose a teacher —") : L("Henüz öğretmen yok", "No teachers yet")}</option>
              {allTeachers.map((tc) => <option key={tc.id} value={tc.id}>{tc.name} · {tc.email}</option>)}
            </select>
          </label>
          <button type="submit" className="primary-button" disabled={!allTeachers.length}>{L("Panelini görüntüle", "View their panel")}</button>
        </form>
      </section>
      <section className="dashboard-panel overflow-x-auto">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="text-xs text-[color:var(--muted)]"><tr><th className="py-2">{L("Kişi", "Person")}</th><th>{L("Seviye", "Level")}</th><th /></tr></thead>
          <tbody>
            {admins.map((a) => (
              <tr key={a.id} className="border-t border-[color:var(--border)] align-top">
                <td className="py-2.5"><span className="font-bold">{a.name}</span>{a.isActive ? "" : L(" (pasif)", " (inactive)")}<span className="block text-xs text-[color:var(--muted)]">{a.email}</span></td>
                <td className="py-2.5">
                  {a.role === "SUPER_ADMIN" ? (
                    <b>{label(a.role)}</b>
                  ) : (
                    <form action={setAdminLevelAction.bind(null, a.id)} className="flex flex-wrap items-center gap-2">
                      <select name="level" defaultValue={a.role} aria-label={L("Seviye", "Level")} className="rounded-lg border px-2 py-1.5">{levels}</select>
                      <label className="flex items-center gap-1 text-xs"><input type="checkbox" name="alsoTeaches" defaultChecked={a.alsoTeaches} /> {L("öğretmen", "teacher")}</label>
                      <button type="submit" className="ghost-button text-xs">{L("Kaydet", "Save")}</button>
                    </form>
                  )}
                </td>
                <td className="py-2.5 text-right">
                  {a.role === "SUPER_ADMIN" || a.id === owner.id ? null : (
                    <form action={removeAdminAction.bind(null, a.id)}><button type="submit" className="text-xs font-bold text-red-700 underline">{L("Yetkiyi kaldır", "Remove rights")}</button></form>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </main>
  );
}
