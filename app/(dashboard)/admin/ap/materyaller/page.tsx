import type { Metadata } from "next";
import { apViewer, requireApStaff } from "@/server/auth/context";
import { db } from "@/server/db";
import { listSubjects, materialsFor } from "@/server/services/ap.service";
import { createMaterialAction, deleteMaterialAction, setMaterialFreeAction } from "@/app/actions/ap";
import { FlashMessage } from "@/components/ap/ApNotice";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return { title: t(locale, "AP materyalleri", "AP materials") };
}

/** Admins add materials and set the free flag. Teachers see free materials and their own, read-only. */
export default async function AdminApMaterialsPage({ searchParams }: { searchParams: Promise<{ ok?: string; hata?: string }> }) {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const user = await apViewer(await requireApStaff());
  const { ok, hata } = await searchParams;
  const admin = user.role !== "TEACHER";
  const [{ items }, subjects, teachers] = await Promise.all([
    materialsFor(user),
    admin ? listSubjects() : Promise.resolve([]),
    admin ? db.user.findMany({ where: { role: "TEACHER", isActive: true }, select: { id: true, name: true }, orderBy: { name: "asc" } }) : Promise.resolve([]),
  ]);
  return (
    <main lang={locale} className="space-y-6">
      <section className="dashboard-panel">
        <h1 className="page-title">{L("AP materyalleri", "AP materials")}</h1>
        <p className="page-copy mt-1">{admin ? L("Ücretsiz işaretli materyaller ücretsiz plandaki öğrencilere ve tüm öğretmenlere açılır; diğerleri ücretli planlarla açılır.", "Materials marked free open for students on the free plan and for all teachers; the rest open with paid plans.") : L("Ücretsiz materyaller ve size atananlar (yalnızca görüntüleme).", "Free materials and materials assigned to you (view only).")}</p>
      </section>
      <FlashMessage ok={ok} error={hata} />
      {admin ? (
        <details className="dashboard-panel">
          <summary className="cursor-pointer text-lg font-black">{L("Materyal ekle", "Add material")}</summary>
          <form action={createMaterialAction} className="mt-4 grid gap-3 sm:grid-cols-2">
            <label className="text-sm font-bold">{L("Ders", "Subject")}<select name="subjectId" className="mt-1 w-full rounded-lg border px-2 py-2 font-normal">{subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></label>
            <label className="text-sm font-bold">{L("Başlık", "Title")}<input name="title" required className="mt-1 w-full rounded-lg border px-2 py-2 font-normal" /></label>
            <label className="text-sm font-bold sm:col-span-2">{L("Bağlantı (https://… veya /…)", "Link (https://… or /…)")}<input name="url" required className="mt-1 w-full rounded-lg border px-2 py-2 font-normal" /></label>
            <label className="text-sm font-bold sm:col-span-2">{L("Açıklama", "Description")}<input name="description" className="mt-1 w-full rounded-lg border px-2 py-2 font-normal" /></label>
            <label className="text-sm font-bold">{L("Sahip öğretmen (isteğe bağlı)", "Owner teacher (optional)")}<select name="ownerTeacherId" className="mt-1 w-full rounded-lg border px-2 py-2 font-normal"><option value="">—</option>{teachers.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</select></label>
            <label className="flex items-center gap-2 self-end text-sm font-bold"><input type="checkbox" name="isFree" /> {L("Ücretsiz", "Free")}</label>
            <button type="submit" className="primary-button sm:col-span-2 sm:w-fit">{L("Ekle", "Add")}</button>
          </form>
        </details>
      ) : null}
      <section className="dashboard-panel overflow-x-auto">
        {items.length ? (
          <table className="w-full min-w-[560px] text-left text-sm">
            <thead className="text-xs text-[color:var(--muted)]"><tr><th className="py-2">{L("Materyal", "Material")}</th><th>{L("Ders", "Subject")}</th><th>{L("Erişim", "Access")}</th><th /></tr></thead>
            <tbody>
              {items.map((m) => (
                <tr key={m.id} className="border-t border-[color:var(--border)]">
                  <td className="py-2.5"><a href={`/ap/materyal/${m.id}`} className="font-bold underline">{m.title}</a></td>
                  <td>{m.subjectName}</td>
                  <td>
                    {admin ? (
                      <form action={setMaterialFreeAction.bind(null, m.id, !m.isFree)}><button type="submit" className="ghost-button text-xs" aria-label={`${m.title}: ${m.isFree ? L("ücretli yap", "make paid") : L("ücretsiz yap", "make free")}`}>{m.isFree ? L("Ücretsiz ✓", "Free ✓") : L("Ücretli", "Paid")}</button></form>
                    ) : m.isFree ? L("Ücretsiz", "Free") : L("Size atandı", "Assigned to you")}
                  </td>
                  <td className="text-right">{admin ? <form action={deleteMaterialAction.bind(null, m.id)}><button type="submit" className="text-xs font-bold text-red-700 underline">{L("Sil", "Delete")}</button></form> : null}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="text-sm text-[color:var(--muted)]">{L("Materyal yok.", "No materials.")}</p>
        )}
      </section>
    </main>
  );
}
