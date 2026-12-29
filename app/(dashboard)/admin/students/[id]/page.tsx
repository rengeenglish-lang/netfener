import { countryName } from "@/lib/geo";
import { isAdmin } from "@/lib/roles";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getStudentForAdmin } from "@/server/services/admin-students.service";
import { getActiveGoal } from "@/server/services/diagnostic-goals.service";
import { getRoadmap } from "@/server/services/study-roadmap.service";
import { getAttemptHistory } from "@/server/services/diagnostic-results.service";
import { db } from "@/server/db";
import { listMessagesForStudent } from "@/server/services/messages.service";
import { SeverityBadge } from "@/components/diagnostics/SeverityBadge";
import { intlLocale, t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";
import { getAuthContext } from "@/server/auth/context";
import { listGrantableProducts, listStudentAccess } from "@/server/services/admin-grants.service";
import { grantProductAction, revokeGrantAction } from "@/app/actions/admin-grants";
import { GrantAccessPanel } from "@/components/admin/GrantAccessPanel";
import { StudentActivityReport } from "@/components/admin/StudentActivityReport";
import { StaffMessageForm } from "@/components/messages/StaffMessageForm";
import { ACTIVITY_AREAS, getStudentActivityReport, parseReportPeriod, type ActivityArea } from "@/server/services/student-activity-report.service";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return { title: t(locale, "Öğrenci Detayı", "Student Details") };
}

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ period?: string; area?: string }> };

export default async function AdminStudentDetailPage({ params, searchParams }: Props) {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const { id } = await params;
  const query = await searchParams;
  const period = parseReportPeriod(query.period);
  const area = (ACTIVITY_AREAS as readonly string[]).includes(query.area ?? "") ? (query.area as ActivityArea) : null;
  const student = await getStudentForAdmin(id);
  if (!student) notFound();

  const viewer = await getAuthContext();
  const isAdministrator = isAdmin(viewer?.role);
  const [access, grantable] = isAdministrator ? await Promise.all([listStudentAccess(id), listGrantableProducts()]) : [[], []];
  const report = isAdministrator ? await getStudentActivityReport(id, period, locale) : null;
  const conversation = (await listMessagesForStudent(id)).slice(0, 5);

  const goal = await getActiveGoal(id);
  const [roadmap, history, responses] = await Promise.all([
    goal ? getRoadmap(id, goal.id) : Promise.resolve([]),
    getAttemptHistory(id),
    db.diagnosticResponse.findMany({ where: { attempt: { userId: id } }, select: { isCorrect: true } }),
  ]);

  const totalAnswered = responses.length;
  const totalCorrect = responses.filter((r) => r.isCorrect === true).length;
  const overallAccuracy = totalAnswered ? Math.round((totalCorrect / totalAnswered) * 100) : 0;
  const weakTopics = roadmap.filter((item) => item.status !== "COMPLETED");
  const completedCount = roadmap.filter((item) => item.status === "COMPLETED").length;

  return (
    <div>
      <p className="eyebrow">
        <Link href="/admin/students" className="hover:underline">{L("Öğrenciler", "Students")}</Link> › {student.name}
      </p>
      <h1 className="page-title">{student.name}</h1>
      <p className="page-copy">{student.email}{student.city || student.country ? ` · ${[student.city, countryName(student.country, locale)].filter(Boolean).join(", ")}` : ""}</p>
      <a href="#message" className="primary-button mt-3 inline-flex">{L("Mesaj gönder", "Send message")}</a>

      <section id="message" className="dashboard-panel mt-6 scroll-mt-24">
        <h2 className="section-title !text-lg">{L("Öğrenciye mesaj gönder", "Message this student")}</h2>
        <StaffMessageForm studentId={id} studentName={student.name ?? undefined} />
        {conversation.length ? (
          <div className="mt-6">
            <h3 className="text-sm font-bold">{L("Son mesajlar", "Recent messages")}</h3>
            <ul className="mt-2 divide-y divide-[color:var(--border)] text-sm">
              {conversation.map((m) => (
                <li key={m.id} className="py-3">
                  <p className="text-xs text-[color:var(--muted)]">{m.sentById ? L(`${m.sentBy?.name ?? "Netfener"} → öğrenci`, `${m.sentBy?.name ?? "Netfener"} → student`) : L("Öğrenciden", "From the student")} · {m.createdAt.toLocaleString(intlLocale(locale), { timeZone: "Europe/Istanbul" })}</p>
                  <p className="mt-1 whitespace-pre-wrap">{m.body}</p>
                  {m.reply ? <p className="mt-2 whitespace-pre-wrap rounded-lg bg-[color:var(--brand-soft)] p-2"><b>{m.sentById ? L("Öğrenci", "Student") : (m.repliedBy?.name ?? L("Yanıt", "Reply"))}:</b> {m.reply}</p> : <p className="mt-1 text-xs font-semibold text-amber-700">{m.sentById ? L("Öğrenci henüz yanıtlamadı", "No reply from the student yet") : L("Yanıt bekliyor", "Awaiting reply")}</p>}
                </li>
              ))}
            </ul>
            <a href="/admin/mesajlar" className="mt-2 inline-block text-xs font-bold text-[color:var(--brand)] hover:underline">{L("Tüm mesajlar", "All messages")}</a>
          </div>
        ) : null}
      </section>

      {report ? <StudentActivityReport studentId={id} report={report} period={period} area={area} locale={locale} /> : null}

      {isAdministrator ? (
        <section className="dashboard-panel mt-6">
          <h2 className="section-title !text-lg">{L("Erişimler ve materyaller", "Access and materials")}</h2>
          <p className="mt-1 text-sm text-[color:var(--muted)]">{L("Öğrenciye ödeme almadan kurs, grup dersi, plan, e-kitap ya da Premium üyelik tanımlayabilirsiniz. 0 TL'lik bir sipariş olarak kaydedilir, fatura kesilmez ve kayıt altına alınır.", "Give this student a course, group lessons, a plan, an e-book or Premium without payment. It is recorded as a 0 TL order, without an invoice, and audited.")}</p>
          {access.length ? (
            <ul className="mt-4 divide-y divide-[color:var(--border)]">
              {access.map((row) => (
                <li key={row.key} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
                  <span className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-[color:var(--surface-muted,#f1f5f9)] px-2 py-0.5 text-xs font-bold text-[color:var(--muted)]">{row.kind}</span>
                    <span className="font-bold">{row.title}</span>
                    {row.granted ? <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-bold text-amber-800">{L("Yönetici tanımladı", "Granted by admin")}</span> : null}
                  </span>
                  <span className="flex items-center gap-3">
                    <span className={row.active ? "font-semibold text-[color:var(--accent-strong)]" : "text-[color:var(--muted)]"}>
                      {row.active ? L("Aktif", "Active") : L("Pasif", "Inactive")}{row.until ? ` · ${row.until.toLocaleDateString(intlLocale(locale))}` : ""}
                    </span>
                    {row.granted && row.active && row.orderId ? (
                      <form action={revokeGrantAction.bind(null, id, row.orderId)}>
                        <button type="submit" className="text-xs font-bold text-[color:var(--danger)] hover:underline">{L("Geri al", "Revoke")}</button>
                      </form>
                    ) : null}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-sm text-[color:var(--muted)]">{L("Bu öğrencinin henüz bir erişimi yok.", "This student has no access yet.")}</p>
          )}
          <GrantAccessPanel options={grantable} action={grantProductAction.bind(null, id)} />
        </section>
      ) : null}

      {goal ? (
        <div className="dashboard-panel mt-6">
          <p className="eyebrow">Aktif Hedef</p>
          <p className="mt-2 font-bold text-[color:var(--foreground)]">{goal.examType.name} · Hedef: {goal.targetScoreRaw}</p>
        </div>
      ) : (
        <p className="page-copy mt-6">{L("Bu öğrenci henüz bir hedef belirlemedi.", "This student hasn't set a goal yet.")}</p>
      )}

      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
        {[
          { value: completedCount, label: "Tamamlanan Konu" },
          { value: totalAnswered, label: L("Çözülen Soru", "Questions solved") },
          { value: `%${overallAccuracy}`, label: L("Ortalama Doğruluk", "Average accuracy") },
          { value: history.length, label: "Toplam Deneme" },
        ].map((stat) => (
          <div key={stat.label} className="learning-stat">
            <div>
              <strong>{stat.value}</strong>
              <span>{stat.label}</span>
            </div>
          </div>
        ))}
      </div>

      {weakTopics.length ? (
        <section className="dashboard-panel mt-6">
          <h2 className="section-title !text-lg">{L("Geliştirilmesi Gereken Konular", "Topics to improve")}</h2>
          <ul className="mt-4 divide-y divide-[color:var(--border)]">
            {weakTopics.map((item) => (
              <li key={item.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <span className="text-sm font-bold">{item.topic.name}</span>
                <SeverityBadge severity={item.severityAtCreation} />
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section className="dashboard-panel mt-6">
        <h2 className="section-title !text-lg">{L("Geçmiş", "History")}</h2>
        {history.length ? (
          <ul className="mt-4 divide-y divide-[color:var(--border)]">
            {history.map((a) => (
              <li key={a.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
                <span className="font-bold">{a.topicName ?? a.examName} · {a.completedAt?.toLocaleDateString(intlLocale(locale))}</span>
                <span className="font-bold text-[color:var(--accent-strong)]">%{a.percentage} ({a.correct}/{a.total})</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-4 text-sm text-[color:var(--muted)]">{L("Henüz soru çözmemiş.", "Hasn't solved any questions yet.")}</p>
        )}
      </section>
    </div>
  );
}
