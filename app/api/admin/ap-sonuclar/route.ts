import { isApStaff } from "@/lib/roles";
import { apViewer, getAuthContext } from "@/server/auth/context";
import { apResults } from "@/server/services/ap.service";
import { apResultsQuery } from "@/lib/ap";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Excel only reads Turkish characters correctly when the file starts with this marker. */
const BOM = "\uFEFF";
const cell = (value: string) => `"${value.replace(/"/g, '""')}"`;
const stamp = (date: Date | null) => (date ? new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Istanbul", dateStyle: "short", timeStyle: "short" }).format(date) : "");

/** The results page as a spreadsheet, with the same filters. Teachers get their own mocks only. */
export async function GET(request: Request) {
  const signedIn = await getAuthContext();
  if (!signedIn || !isApStaff(signedIn.role)) return Response.json({ error: "You do not have permission to do this." }, { status: 403 });
  const user = await apViewer(signedIn);
  const p = new URL(request.url).searchParams;
  const rows = await apResults(user, apResultsQuery({ mock: p.get("mock") ?? undefined, subject: p.get("subject") ?? undefined, from: p.get("from") ?? undefined, to: p.get("to") ?? undefined }));
  const lines = [
    ["Student", "Subject", "Mock", "Submitted", "Marked", "Score", "Max score", "Percent", "Tab switches"],
    ...rows.map((r) => [r.studentName, r.subjectName, r.mockTitle, stamp(r.submittedAt), stamp(r.markedAt), String(r.score), String(r.maxScore), r.percent === null ? "" : String(r.percent), String(r.tabSwitches)]),
  ].map((r) => r.map(cell).join(","));
  return new Response(BOM + lines.join("\r\n") + "\r\n", {
    headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="ap-results-${new Date().toISOString().slice(0, 10)}.csv"`, "Cache-Control": "no-store" },
  });
}
