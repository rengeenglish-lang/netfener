import { isAdmin } from "@/lib/roles";
import { getAuthContext } from "@/server/auth/context";
import { listPublicLevelResults } from "@/server/services/public-level-test.service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Excel only reads Turkish characters correctly when the file starts with this marker. */
const BOM = "\uFEFF";
/** Quoted, and a leading = + - @ is defused so a spreadsheet never runs it as a formula. */
const cell = (value: string) => `"${(/^[=+\-@]/.test(value) ? `'${value}` : value).replace(/"/g, '""')}"`;
const stamp = (date: Date | null) => (date ? new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Istanbul", dateStyle: "short", timeStyle: "short" }).format(date) : "");

/** The free level test list as a spreadsheet (admins only: it holds visitors' email addresses). */
export async function GET(request: Request) {
  const user = await getAuthContext();
  if (!user || !isAdmin(user.role)) return Response.json({ error: "You do not have permission to do this." }, { status: 403 });
  const all = new URL(request.url).searchParams.get("tumu") === "1";
  const rows = await listPublicLevelResults({ withEmailOnly: !all, take: 20_000 });
  const lines = [
    ["Date", "Email", "Agreed to news", "Emailed", "Test", "CEFR", "Correct", "Total", "Member"],
    ...rows.map((r) => [stamp(r.createdAt), r.email ?? "", r.email ? (r.marketingConsent ? "yes" : "no") : "", stamp(r.emailedAt), r.testName, r.cefr ?? "", String(r.correct), String(r.total), r.userId ? "yes" : "no"]),
  ].map((r) => r.map(cell).join(","));
  return new Response(BOM + lines.join("\r\n") + "\r\n", {
    headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="level-tests-${new Date().toISOString().slice(0, 10)}.csv"`, "Cache-Control": "no-store" },
  });
}
