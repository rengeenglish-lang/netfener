import type { Metadata } from "next";
import { requireAdministrator } from "@/server/auth/context";
import { listCurriculaForAdmin } from "@/server/services/curriculum.service";
import { ACTIVITY_TYPES, ACTIVITY_LABELS, ACTIVITY_LABELS_EN, approvedProgrammePlans } from "@/lib/curriculum";
import { ImportCurriculumPlans } from "@/components/admin/ImportCurriculumPlans";
import { intlLocale, t, type Locale } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return { title: t(locale, "250 Saatlik Programlar", "250-Hour Programmes"), robots: { index: false, follow: false } };
}
const hoursIn = (locale: Locale) => (minutes: number) => new Intl.NumberFormat(intlLocale(locale), { maximumFractionDigits: 2 }).format(minutes / 60);

export default async function CurriculaPage() {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const hours = hoursIn(locale);
  const actor = await requireAdministrator();
  const courses = await listCurriculaForAdmin(actor.id);
  return <div className="space-y-6">
    <header>
      <p className="eyebrow">{L("Akademik programlar", "Academic programmes")}</p>
      <h1 className="page-title">{L("250 saatlik hazırlık programları", "250-hour preparation programmes")}</h1>
      <p className="mt-3 text-[color:var(--muted)]">{L("Canlı öğretim, uygulama, simülasyon, bağımsız çalışma ve değerlendirme birlikte hesaplanır. Ödeme dönemi program süresini değiştirmez.", "Live teaching, practice, simulation, independent study and assessment are counted together. The payment period does not change the programme length.")}</p>
    </header>
    <section className="dashboard-panel p-5">
      <h2 className="text-lg font-bold">{L("Onaylı planlar ve etkinlik envanteri", "Approved plans and activity inventory")}</h2>
      <p className="mt-2">{L(`${approvedProgrammePlans.length} sınava özgü plan onaylandı. Modül bütçeleri 250 saattir; ders ve etkinlikler tanımlandıkça gerçek program toplamı hesaplanır.`, `${approvedProgrammePlans.length} exam-specific plans approved. Module budgets are 250 hours; the real programme total is worked out as lessons and activities are added.`)}</p>
      <p className="mt-2 text-sm text-[color:var(--muted)]">{L("Taslaklar satışa açılmaz. Eksik süre, kaynak veya simülasyon bağlantısı varsa yayın engellenir. Süreler otomatik değiştirilmez.", "Drafts are not put on sale. Publishing is blocked while time, sources or simulation links are missing. Times are never changed automatically.")}</p>
      {courses.length < approvedProgrammePlans.length && <ImportCurriculumPlans />}
    </section>
    {courses.length === 0 ? <section className="dashboard-panel p-5">
      <h2 className="font-bold">{L("Henüz içe aktarılmış program yok", "No programmes imported yet")}</h2>
      <p className="mt-2">{L("Onaylı planları yukarıdaki düğmeyle ekleyin. Mevcut kurslar ve öğrenci ilerlemeleri korunur.", "Add the approved plans with the button above. Existing courses and student progress are kept.")}</p>
      <ul className="mt-4 grid gap-3 sm:grid-cols-2">{approvedProgrammePlans.map((plan) => <li key={plan.key} className="rounded-xl border border-[color:var(--border)] p-3"><strong>{plan.name}</strong><p>{L(`${plan.modules.length} modül · 250 saat planlandı`, `${plan.modules.length} modules · 250 hours planned`)}</p></li>)}</ul>
    </section> : courses.map((course) => <section key={course.id} className="dashboard-panel p-5 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <h2 className="text-xl font-bold">{course.product.title}</h2>
        <span className="rounded-full bg-[color:var(--accent-soft)] px-3 py-1 text-sm font-bold">{course.curriculumPublishedAt ? L("Yayımlandı", "Published") : L("Taslak — satışa kapalı", "Draft — not on sale")}</span>
      </div>
      <p className="text-lg font-bold">{L("Tanımlı etkinlikler", "Defined activities")}: {hours(course.report.totalMinutes)} / 250 {L("saat", "hours")}</p>
      <p>{L("Onaylı modül planı", "Approved module plan")}: {hours(course.report.plannedMinutes)} {L("saat", "hours")}</p>
      <dl className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{ACTIVITY_TYPES.map((type) => <div key={type} className="rounded-xl border border-[color:var(--border)] p-3">
        <dt className="font-bold">{(locale === "en" ? ACTIVITY_LABELS_EN : ACTIVITY_LABELS)[type]}</dt>
        <dd>{L(`${hours(course.report.defined[type])} saat tanımlı / ${hours(course.report.planned[type])} saat planlandı`, `${hours(course.report.defined[type])} hours defined / ${hours(course.report.planned[type])} hours planned`)}</dd>
      </div>)}</dl>
      <details className="rounded-xl border border-[color:var(--border)] p-4">
        <summary className="cursor-pointer font-bold focus-ring">{L("Modüller ve kapsam", "Modules and scope")}</summary>
        <ol className="mt-4 space-y-4">{course.modules.map((module, index) => <li key={module.id}>
          <h3 className="font-bold">{index + 1}. {module.title}</h3>
          <p className="mt-1 text-sm">{module.description}</p>
          <p className="mt-1 text-sm text-[color:var(--muted)]">{L(`${hours(module.durationBudgets.reduce((sum, b) => sum + b.minutes, 0))} saat planlandı · ${module.units.length} ünite · ${module.lessons.length} ders`, `${hours(module.durationBudgets.reduce((sum, b) => sum + b.minutes, 0))} hours planned · ${module.units.length} units · ${module.lessons.length} lessons`)}</p>
        </li>)}</ol>
      </details>
      {course.report.issues.length > 0 && <details className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-amber-950">
        <summary className="cursor-pointer font-bold focus-ring">{L("Yayın için tamamlanması gerekenler", "To finish before publishing")} ({course.report.issues.length})</summary>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-sm">{course.report.issues.map((issue, i) => <li key={i}>{issue}</li>)}</ul>
      </details>}
    </section>)}
  </div>;
}
