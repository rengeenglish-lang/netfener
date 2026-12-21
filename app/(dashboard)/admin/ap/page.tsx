import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { apViewer, requireApStaff } from "@/server/auth/context";
import { listManagedMocks, teacherReport } from "@/server/services/ap.service";
import { removeApExamAction } from "@/app/actions/ap";
import { ApPracticeNotice } from "@/components/ap/ApNotice";
import { mockStatusLabel } from "@/lib/ap";
import { ApTour } from "@/components/ap/ApTour";
import { teacherTour } from "@/lib/ap-tour";
import { setApViewAction } from "@/app/actions/ap-view";
import { getLocale } from "@/lib/i18n-server";
import { tourAutoStart } from "@/server/services/ap-tour.service";
import { t } from "@/lib/i18n";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return { title: t(locale, "AP denemeleri", "AP Mocks") };
}

export default async function AdminApMocksPage() {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const user = await apViewer(await requireApStaff());
  const [mocks, report, autoTour] = await Promise.all([listManagedMocks(user), teacherReport(user), tourAutoStart(user.id).catch(() => false)]);
  const admin = user.role !== "TEACHER";
  const review = mocks.filter((m) => m.status === "REVIEW");
  return (
    <main lang={locale} className="space-y-6">
      {user.canSwitchView ? (
        <div role="group" aria-label={L("Görünüm", "View")} className="flex flex-wrap items-center gap-2 text-sm">
          <span className="font-bold">{L("Görünüm:", "View:")}</span>
          <form action={setApViewAction.bind(null, "admin")}><button type="submit" aria-pressed={!user.teacherView} className={user.teacherView ? "ghost-button text-xs" : "primary-button text-xs"}>{L("Yönetici", "Admin")}</button></form>
          <form action={setApViewAction.bind(null, "teacher")}><button type="submit" aria-pressed={user.teacherView} className={user.teacherView ? "primary-button text-xs" : "ghost-button text-xs"}>{L("Öğretmen", "Teacher")}</button></form>
        </div>
      ) : null}
      <section className="dashboard-panel">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="page-title">{L("AP denemeleri", "AP mocks")}</h1>
            <p className="page-copy mt-1">{admin ? L("Tüm öğretmenlerin denemeleri. Onay bekleyenleri inceleyip yayınlayın.", "Mocks from all teachers. Review the ones awaiting approval and publish them.") : L("Yazdığınız denemeler. Biri hazır olunca onaya gönderin; yönetici yayınlayınca öğrenciler görür.", "Mocks you have written. When one is ready, send it for approval; students see it once an admin publishes it.")}</p>
            <ApPracticeNotice className="mt-2" />
          </div>
          <div className="flex flex-wrap gap-2">
            <ApTour steps={teacherTour(locale)} autoStart={autoTour} />
            <Link href="/yardim#ap-ogretmen" data-tour="t-guide" className="ghost-button">{L("Öğretmen rehberi", "Teacher guide")}</Link>
            <span data-tour="t-marking" className="inline-flex flex-wrap gap-2">
              <Link href="/admin/ap/degerlendirme" className="ghost-button">{L("Değerlendirme sırası", "Marking queue")}</Link>
              <Link href="/admin/ap/sonuclar" className="ghost-button">{L("Sonuçlar", "Results")}</Link>
            </span>
            <Link href="/admin/ap/kurslar" className="ghost-button">{L("Kurslarım", "My courses")}</Link>
            <Link href="/admin/ap/ogrenciler" data-tour="t-students" className="ghost-button">{L("Öğrenci ekle", "Add students")}</Link>
            {admin ? <Link href="/admin/ap/ogretmenler" className="ghost-button">{L("AP öğretmenleri", "AP teachers")}</Link> : null}
            {admin ? <Link href="/admin/ap/duyuru" className="ghost-button">{L("Duyuru gönder", "Send a notice")}</Link> : null}
            <Link href="/admin/ap/yeni" data-tour="t-new" className="primary-button inline-flex items-center gap-1.5"><Plus size={16} aria-hidden="true" /> {L("Yeni deneme", "New mock")}</Link>
          </div>
        </div>
      </section>
      <section data-tour="t-exams" className="dashboard-panel" aria-labelledby="my-exams">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="my-exams" className="text-lg font-black">{L("AP sınavlarım", "My AP exams")}</h2>
          <Link href="/ap" className="ghost-button inline-flex items-center gap-1.5"><Plus size={16} aria-hidden="true" /> {L("AP sınavı ekle", "Add AP exams")}</Link>
        </div>
        {report.length ? (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="text-xs text-[color:var(--muted)]"><tr><th className="py-2">{L("AP sınavı", "AP exam")}</th><th>{L("Denemeler (yayında)", "Mocks (published)")}</th><th>{L("Öğrenciler", "Students")}</th><th>{L("Değerlendirme bekleyen", "Waiting to mark")}</th><th>{L("Değerlendirilen", "Marked")}</th><th>{L("Ortalama puan", "Average score")}</th><th /></tr></thead>
              <tbody>
                {report.map((r) => (
                  <tr key={r.subjectId} className="border-t border-[color:var(--border)]">
                    <td className="py-2.5 font-bold">{r.name}</td>
                    <td>{r.mocks} ({r.published})</td>
                    <td>{r.students}</td>
                    <td>{r.waiting ? <Link href="/admin/ap/degerlendirme" className="font-bold underline">{r.waiting}</Link> : 0}</td>
                    <td>{r.marked ? <Link href={`/admin/ap/sonuclar?subject=${r.subjectId}`} className="font-bold underline">{r.marked}</Link> : 0}</td>
                    <td>{r.average !== null ? <Link href={`/admin/ap/sonuclar?subject=${r.subjectId}`} className="underline">{r.average}%</Link> : "—"}</td>
                    <td className="text-right"><form action={removeApExamAction.bind(null, r.subjectId)}><button type="submit" className="text-xs font-bold text-[color:var(--muted)] underline" aria-label={L(`${r.name} kaldır`, `Remove ${r.name}`)}>{L("Kaldır", "Remove")}</button></form></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : locale === "tr" ? (
          <p className="mt-3 text-sm text-[color:var(--muted)]">Öğrettiğiniz AP sınavlarını <Link href="/ap" className="font-bold underline">College Board AP sınavları</Link> sayfasından ekleyin: her biri için burada bir rapor görürsünüz ve deneme oluştururken önce bunlar gelir.</p>
        ) : (
          <p className="mt-3 text-sm text-[color:var(--muted)]">Add the AP exams you teach from <Link href="/ap" className="font-bold underline">College Board AP Exams</Link>: you get a report for each one here, and they come first when you create a mock.</p>
        )}
      </section>
      {admin && review.length ? <p className="rounded-xl bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-900">{L(`${review.length} deneme onay bekliyor.`, `${review.length} mock(s) awaiting approval.`)}</p> : null}
      <section data-tour="t-mocks" className="dashboard-panel overflow-x-auto">
        {mocks.length ? (
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="text-xs text-[color:var(--muted)]"><tr><th className="py-2">{L("Deneme", "Mock")}</th><th>{L("Ders", "Subject")}</th>{admin ? <th>{L("Öğretmen", "Teacher")}</th> : null}<th>{L("Durum", "Status")}</th><th>{L("Sorular", "Questions")}</th><th>{L("Çözümler", "Attempts")}</th></tr></thead>
            <tbody>
              {mocks.map((m) => (
                <tr key={m.id} className="border-t border-[color:var(--border)]">
                  <td className="py-2.5"><Link href={`/admin/ap/${m.id}`} className="font-bold underline">{m.title}</Link></td>
                  <td>{m.subject.name}</td>
                  {admin ? <td>{m.ownerTeacher.name}</td> : null}
                  <td>{mockStatusLabel(locale, m.status)}</td>
                  <td>{m._count.questions}</td>
                  <td>{m._count.attempts}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="text-sm text-[color:var(--muted)]">{L("Henüz deneme yok.", "No mocks yet.")} <Link href="/admin/ap/yeni" className="font-bold underline">{L("İlk denemenizi oluşturun", "Create your first mock")}</Link>.</p>
        )}
      </section>
    </main>
  );
}
