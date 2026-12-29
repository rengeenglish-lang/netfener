import { isAdmin } from "@/lib/roles";
import { getAuthContext } from "@/server/auth/context";
import { getStudentForAdmin } from "@/server/services/admin-students.service";
import { activityAreaLabel, getStudentActivityReport, parseReportPeriod, reportPeriodLabel } from "@/server/services/student-activity-report.service";
import { getLocale } from "@/lib/i18n-server";
import { t } from "@/lib/i18n";
import { toSlug } from "@/lib/slug";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Excel only reads Turkish characters correctly when the file starts with this marker. */
const BOM = "\uFEFF";
const cell = (value: string) => `"${value.replace(/"/g, '""')}"`;
const stamp = (date: Date) => new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Istanbul", dateStyle: "short", timeStyle: "short" }).format(date);

/** One student's activity report as a spreadsheet: the summary first, then every event in the period. Administrators only. */
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const viewer = await getAuthContext();
  if (!viewer || (!isAdmin(viewer.role))) return Response.json({ error: "Yetkiniz yok." }, { status: 403 });

  const { id } = await params;
  const student = await getStudentForAdmin(id);
  if (!student) return Response.json({ error: "Öğrenci bulunamadı." }, { status: 404 });

  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const period = parseReportPeriod(new URL(request.url).searchParams.get("period") ?? undefined);
  const report = await getStudentActivityReport(id, period, locale);
  if (!report) return Response.json({ error: "Öğrenci bulunamadı." }, { status: 404 });

  const lines: string[][] = [
    [L("Öğrenci", "Student"), student.name], [L("E-posta", "Email"), student.email],
    [L("Dönem", "Period"), reportPeriodLabel(period, locale)], [L("Hazırlanma", "Generated"), stamp(report.to)],
    [L("Kayıt tarihi", "Joined"), stamp(report.joinedAt)], [L("Son etkinlik", "Last active"), report.lastActiveAt ? stamp(report.lastActiveAt) : "—"],
    [L("Aktif gün", "Active days"), String(report.activeDays)], [L("Sayfa görüntüleme", "Page views"), String(report.pageViews)],
    [],
    [L("Alan", "Area"), L("Etkinlik", "Events"), L("Özet", "Summary")],
    ...report.summary.map((row) => [activityAreaLabel(row.area, locale), String(row.count), row.facts.join(" · ")]),
    [],
    [L("Tarih", "Date"), L("Alan", "Area"), L("Etkinlik", "Activity"), L("Ayrıntı", "Detail")],
    ...report.events.map((event) => [stamp(event.at), activityAreaLabel(event.area, locale), event.title, event.detail ?? ""]),
  ];
  const csv = BOM + lines.map((line) => line.map(cell).join(",")).join("\r\n");
  const filename = `${toSlug(student.name) || "ogrenci"}-${L("etkinlik", "activity")}-${period}.csv`;
  return new Response(csv, { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="${filename}"`, "Cache-Control": "no-store" } });
}
