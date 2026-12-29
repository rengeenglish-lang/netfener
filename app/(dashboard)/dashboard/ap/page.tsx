import type { Metadata } from "next";
import Link from "next/link";
import { Bell, BookOpen, Clock, Plus, X } from "lucide-react";
import { getAuthContext } from "@/server/auth/context";
import { apStanding, listMocksForStudent, listSubjects, myApSubjectIds, myAttempts, studentReport } from "@/server/services/ap.service";
import { removeApExamAction } from "@/app/actions/ap";
import { ApPracticeNotice } from "@/components/ap/ApNotice";
import { AP_CATALOG, AP_HOME, parseSections } from "@/lib/ap";
import { CHOOSE_PLAN_HREF } from "@/server/services/plan-choice.service";
import { NOTIFICATIONS_HREF } from "@/lib/student-nav";
import { DeviceCheck } from "@/components/ap/DeviceCheck";
import { ApTour } from "@/components/ap/ApTour";
import { studentTour } from "@/lib/ap-tour";
import { getLocale } from "@/lib/i18n-server";
import { t } from "@/lib/i18n";
import { tourAutoStart } from "@/server/services/ap-tour.service";
import { coursesForStudent } from "@/server/services/ap-courses.service";
import { classExamsForStudent } from "@/server/services/ap-class-exams.service";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return { title: t(locale, "AP denemelerim", "My AP Mocks") };
}

const STATUS = { IN_PROGRESS: "In progress", SUBMITTED: "Awaiting marking", MARKED: "Marked" } as const;
const STATUS_TR = { IN_PROGRESS: "Devam ediyor", SUBMITTED: "Değerlendirme bekliyor", MARKED: "Değerlendirildi" } as const;
const dateIn = (locale: "tr" | "en") => (d: Date | null) => (d ? d.toLocaleDateString(locale === "tr" ? "tr-TR" : "en-GB", { timeZone: "Europe/Istanbul", day: "numeric", month: "short", year: "numeric" }) : "");

export default async function ApHomePage({ searchParams }: { searchParams: Promise<{ preview?: string }> }) {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const { preview } = await searchParams;
  const user = await getAuthContext();
  if (!user) return null;
  const [subjects, mine, mocks, attempts, standing, report, autoTour] = await Promise.all([listSubjects(), myApSubjectIds(user.id), listMocksForStudent(user), myAttempts(user), apStanding(user), studentReport(user), tourAutoStart(user.id).catch(() => false)]);
  const [courses, classExams] = await Promise.all([coursesForStudent(user.id).catch(() => []), classExamsForStudent(user).catch(() => [])]);
  const examWhen = (d: Date) => d.toLocaleString(locale === "tr" ? "tr-TR" : "en-GB", { dateStyle: "medium", timeStyle: "short" });
  const added = subjects.filter((s) => mine.includes(s.id));
  const date = dateIn(locale);
  return (
    <main lang={locale} className="space-y-6">
      <section className="dashboard-panel">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="eyebrow">AP</p>
            <h1 className="page-title mt-2">{L("AP denemelerim", "My AP mocks")}</h1>
          </div>
          <ApTour steps={studentTour(locale)} autoStart={autoTour} className="text-xs" />
        </div>
        <p className="page-copy mt-2">{L("Derslerinize ait denemeler burada. Gönderdiğiniz her denemeyi öğretmeniniz değerlendirir; sonucunuz hazır olunca bildirim ve e-posta alırsınız.", "Mocks for your subjects are here. Your teacher marks each mock you submit; you get a notification and an email when your result is ready.")}</p>
        <ApPracticeNotice className="mt-3" />
        {preview === "done" ? <p role="status" className="mt-4 rounded-xl bg-sky-50 px-4 py-3 text-sm text-sky-900">{L("Test önizlemesini bitirdiniz. Hiçbir şey kaydedilmedi; hazır olduğunuzda aşağıdan gerçek bir deneme başlatın.", "You finished the test preview. Nothing was saved; start a real mock below when you are ready.")}</p> : null}
        <div data-tour="ap-practice" className="mt-4 flex flex-wrap items-center gap-3 text-sm">
          <DeviceCheck />
          {locale === "tr" ? (
            <span>Sınav ekranında yeni misiniz? <Link href="/ap/preview" className="font-bold underline">Test önizlemesini deneyin</Link>: her aracı denemek için kısa bir örnek deneme. Hiçbir şey kaydedilmez.</span>
          ) : (
            <span>New to the exam screen? <Link href="/ap/preview" className="font-bold underline">Try the test preview</Link>: a short sample mock to practise with every tool. Nothing is saved.</span>
          )}
        </div>
        {standing.apOnly ? (
          <p className="mt-4 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-900">
            {locale === "tr" ? (
              <>Yalnızca AP denemelerini görüyorsunuz. Netfener’in geri kalanını kullanmak için <Link href={CHOOSE_PLAN_HREF} className="font-bold underline">bir plan seçin</Link> (ücretsiz plan da olur).</>
            ) : (
              <>You are seeing AP mocks only. To use the rest of Netfener, <Link href={CHOOSE_PLAN_HREF} className="font-bold underline">choose a plan</Link> (the free plan works too).</>
            )}
          </p>
        ) : null}
      </section>

      {classExams.length ? (
        <section className="dashboard-panel border-2 border-[color:var(--brand)]" aria-labelledby="class-exams">
          <h2 id="class-exams" className="text-lg font-black">{L("Sınıf sınavlarım", "My class exams")}</h2>
          <ul className="mt-3 divide-y divide-[color:var(--border)]">
            {classExams.map((e) => {
              const done = e.attempt && e.attempt.status !== "IN_PROGRESS";
              const label = done ? L("Gönderildi", "Submitted") : e.attempt ? L("Sınava dön", "Return to the exam") : e.state === "open" ? L("Başla", "Start") : e.state === "waiting" ? L("Bekleme odası", "Lobby") : e.state === "scheduled" ? L("Henüz açılmadı", "Not open yet") : L("Kapandı", "Closed");
              return (
                <li key={e.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                  <div>
                    <p className="font-bold">{e.title} <span className="ml-1 rounded-full bg-[color:var(--canvas)] px-2 py-0.5 text-[11px] font-bold">{e.mode === "LIVE" ? L("Canlı", "Live") : L("Son teslimli", "Deadline")}</span></p>
                    <p className="text-xs text-[color:var(--muted)]">{e.courseName} · {e.teacherName}{e.dueAt ? ` · ${L("Son teslim", "Due")}: ${examWhen(e.dueAt)}` : ""}</p>
                  </div>
                  <Link href={done && e.attempt ? `${AP_HOME}/sonuc/${e.attempt.id}` : `${AP_HOME}/sinif/${e.id}`} className={!done && (e.state === "open" || e.state === "waiting") ? "primary-button" : "secondary-button"}>{label}</Link>
                </li>
              );
            })}
          </ul>
        </section>
      ) : null}

      <section data-tour="ap-subjects" className="dashboard-panel" aria-labelledby="ap-subjects">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="ap-subjects" className="text-lg font-black">{L("AP sınavlarım", "My AP exams")}</h2>
          <Link href={AP_CATALOG} className="ghost-button inline-flex items-center gap-1.5"><Plus size={16} aria-hidden="true" /> {L("AP sınavı ekle", "Add AP exams")}</Link>
        </div>
        {added.length ? (
          <ul className="mt-4 flex flex-wrap gap-2">
            {added.map((s) => (
              <li key={s.id} className="flex items-center gap-1 rounded-full border border-[color:var(--border)] py-1 pl-4 pr-1 text-sm font-bold">
                {s.name}
                <form action={removeApExamAction.bind(null, s.id)}>
                  <button type="submit" aria-label={L(`${s.name} kaldır`, `Remove ${s.name}`)} className="rounded-full p-1.5 text-[color:var(--muted)] hover:bg-slate-100"><X size={14} aria-hidden="true" /></button>
                </form>
              </li>
            ))}
          </ul>
        ) : null}
        {courses.length ? (
          <div className="mt-4">
            <p className="text-xs font-bold uppercase tracking-wide text-[color:var(--muted)]">{L("Kurslarım", "My courses")}</p>
            <ul className="mt-1 space-y-0.5 text-sm">
              {courses.map((c) => <li key={c.id}><b>{c.name}</b>{c.name !== c.subjectName ? ` · ${c.subjectName}` : ""} <span className="text-[color:var(--muted)]">· {L("Öğretmen", "Teacher")}: {c.teacherName}</span></li>)}
            </ul>
          </div>
        ) : null}
        {added.length ? null : (
          <p className="mt-3 text-sm text-[color:var(--muted)]">{L("Henüz bir AP sınavı eklemediniz.", "You have not added an AP exam yet.")} <Link href={AP_CATALOG} className="font-bold underline">{L("College Board AP sınavlarına göz atın", "Browse College Board AP Exams")}</Link>.</p>
        )}
      </section>

      <section data-tour="ap-mocks" className="dashboard-panel" aria-labelledby="ap-mocks">
        <h2 id="ap-mocks" className="text-lg font-black">{L("AP denemeleri", "AP mocks")}</h2>
        {mocks.length ? (
          <ul className="mt-4 grid gap-3 md:grid-cols-2">
            {mocks.map((m) => (
              <li key={m.id} className="rounded-2xl border border-[color:var(--border)] p-4">
                <p className="text-xs font-bold text-[color:var(--muted)]">{m.subject.name}</p>
                <h3 className="mt-1 font-black">{m.title}</h3>
                <p className="mt-1 flex items-center gap-1.5 text-sm text-[color:var(--muted)]"><Clock size={14} aria-hidden="true" /> {L(`${m.timeLimitMinutes} dk · ${parseSections(m.sections).length} bölüm · ${m._count.questions} soru`, `${m.timeLimitMinutes} min · ${parseSections(m.sections).length} sections · ${m._count.questions} questions`)}</p>
                <Link href={`${AP_HOME}/deneme/${m.id}`} className="primary-button mt-3 inline-flex text-xs">{L("Denemeyi aç", "Open mock")}</Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 text-sm text-[color:var(--muted)]">{added.length ? L("Dersleriniz için henüz yayınlanmış deneme yok; yakında tekrar bakın.", "No mocks are published for your subjects yet; check back soon.") : L("Denemelerini burada görmek için bir ders ekleyin.", "Add a subject to see its mocks here.")}</p>
        )}
      </section>

      {report.length ? (
        <section data-tour="ap-report" className="dashboard-panel" aria-labelledby="ap-report">
          <h2 id="ap-report" className="text-lg font-black">{L("Raporum", "My report")}</h2>
          <p className="mt-1 text-sm text-[color:var(--muted)]">{L("Puanlar, öğretmeninizin değerlendirdiği denemelerdeki toplam puanın yüzdesidir.", "Scores are percentages of the marks available, from mocks your teacher has marked.")}</p>
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {report.map((r) => (
              <article key={r.subjectId} className="rounded-2xl border border-[color:var(--border)] p-4">
                <h3 className="font-black">{r.name}</h3>
                {r.taken ? (
                  <>
                    <dl className="mt-3 grid grid-cols-3 gap-2 text-center">
                      <div><dt className="text-xs text-[color:var(--muted)]">{L("Ortalama", "Average")}</dt><dd className="text-2xl font-black tabular-nums">{r.average ?? "—"}{r.average !== null ? "%" : ""}</dd></div>
                      <div><dt className="text-xs text-[color:var(--muted)]">{L("En iyi", "Best")}</dt><dd className="text-2xl font-black tabular-nums">{r.best ?? "—"}{r.best !== null ? "%" : ""}</dd></div>
                      <div><dt className="text-xs text-[color:var(--muted)]">{L("Çözülen deneme", "Mocks taken")}</dt><dd className="text-2xl font-black tabular-nums">{r.taken}</dd></div>
                    </dl>
                    {r.trend.length > 1 ? (
                      <div className="mt-3 flex h-14 items-end gap-1" role="img" aria-label={L(`Sırayla puanlar: %${r.trend.join(", %")}`, `Scores in order: ${r.trend.join("%, ")}%`)}>
                        {r.trend.map((v, i) => <span key={i} className="flex-1 rounded-t bg-[color:var(--brand)]" style={{ height: `${Math.max(v, 4)}%` }} />)}
                      </div>
                    ) : null}
                    <p className="mt-2 text-xs text-[color:var(--muted)]">
                      {r.latest ? L(`Son: ${r.latest.title} denemesinde %${r.latest.pct}. `, `Latest: ${r.latest.pct}% on ${r.latest.title}. `) : ""}
                      {r.waiting ? L(`${r.waiting} deneme değerlendirme bekliyor.`, `${r.waiting} waiting to be marked.`) : ""}
                    </p>
                  </>
                ) : (
                  <p className="mt-2 text-sm text-[color:var(--muted)]">{L("Henüz deneme çözülmedi.", "No mocks taken yet.")}</p>
                )}
              </article>
            ))}
          </div>
        </section>
      ) : null}

      <section data-tour="ap-results" className="dashboard-panel" aria-labelledby="ap-results">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="ap-results" className="text-lg font-black">{L("Sonuçlarım", "My results")}</h2>
          <div data-tour="ap-links" className="flex gap-2">
            <Link href={`${AP_HOME}/materyaller`} className="ghost-button inline-flex items-center gap-1.5 text-xs"><BookOpen size={14} aria-hidden="true" /> {L("Materyaller", "Materials")}</Link>
            <Link href={NOTIFICATIONS_HREF} className="ghost-button inline-flex items-center gap-1.5 text-xs"><Bell size={14} aria-hidden="true" /> {L("Bildirimler", "Notifications")}</Link>
          </div>
        </div>
        {attempts.length ? (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[520px] text-left text-sm">
              <thead className="text-xs text-[color:var(--muted)]"><tr><th className="py-2">{L("Deneme", "Mock")}</th><th>{L("Tarih", "Date")}</th><th>{L("Durum", "Status")}</th><th>{L("Puan", "Score")}</th><th /></tr></thead>
              <tbody>
                {attempts.map((a) => (
                  <tr key={a.id} className="border-t border-[color:var(--border)]">
                    <td className="py-2.5"><span className="font-bold">{a.mockTitle}</span><span className="block text-xs text-[color:var(--muted)]">{a.subjectName}</span></td>
                    <td>{date(a.submittedAt ?? a.startedAt)}</td>
                    <td>{(locale === "tr" ? STATUS_TR : STATUS)[a.status]}</td>
                    <td>{a.score !== null ? `${a.score} / ${a.maxScore}` : "—"}</td>
                    <td className="text-right">
                      {a.status === "IN_PROGRESS" ? <Link href={`/ap/sinav/${a.id}`} className="font-bold underline">{L("Devam et", "Continue")}</Link> : <Link href={`${AP_HOME}/sonuc/${a.id}`} className="font-bold underline">{L("Gör", "View")}</Link>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="mt-3 text-sm text-[color:var(--muted)]">{L("Henüz bir deneme çözmediniz.", "You have not taken a mock yet.")}</p>
        )}
      </section>
    </main>
  );
}
