import type { Metadata } from "next";
import Link from "next/link";
import { Download } from "lucide-react";
import { requireAdministrator } from "@/server/auth/context";
import { db } from "@/server/db";
import { countPublicLevelResultsSince, listPublicLevelResults } from "@/server/services/public-level-test.service";
import { intlLocale, t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return { title: t(locale, "Ücretsiz seviye testleri", "Free level tests") };
}

/** Results of the public /seviye-testi tests and the email addresses visitors left for them. */
export default async function AdminPublicLevelTestsPage({ searchParams }: { searchParams: Promise<{ tumu?: string }> }) {
  await requireAdministrator();
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const all = (await searchParams).tumu === "1";
  const [rows, taken30, emails, consents] = await Promise.all([
    listPublicLevelResults({ withEmailOnly: !all }),
    countPublicLevelResultsSince(30),
    db.publicLevelResult.findMany({ where: { email: { not: null } }, distinct: ["email"], select: { email: true } }).then((r) => r.length),
    db.publicLevelResult.findMany({ where: { email: { not: null }, marketingConsent: true }, distinct: ["email"], select: { email: true } }).then((r) => r.length),
  ]);
  const when = (d: Date) => d.toLocaleString(intlLocale(locale), { timeZone: "Europe/Istanbul", dateStyle: "short", timeStyle: "short" });
  return (
    <div>
      <p className="eyebrow">{L("Pazarlama", "Marketing")}</p>
      <h1 className="page-title">{L("Ücretsiz seviye testleri", "Free level tests")}</h1>
      <p className="page-copy">{L("Üye olmadan çözülen testler ve sonucunu e-postayla isteyenlerin adresleri. Kampanya e-postası yalnızca izin verenlere gönderilmelidir.", "Tests taken without an account, and the addresses of visitors who asked for their result by email. Send marketing emails only to those who agreed.")}</p>
      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        <div className="dashboard-panel"><p className="text-xs font-bold text-[color:var(--muted)]">{L("Son 30 günde çözülen", "Taken in the last 30 days")}</p><p className="text-3xl font-black">{taken30}</p></div>
        <div className="dashboard-panel"><p className="text-xs font-bold text-[color:var(--muted)]">{L("Toplanan e-posta", "Emails collected")}</p><p className="text-3xl font-black">{emails}</p></div>
        <div className="dashboard-panel"><p className="text-xs font-bold text-[color:var(--muted)]">{L("Haber almak isteyen", "Agreed to news")}</p><p className="text-3xl font-black">{consents}</p></div>
      </div>
      <div className="mt-6 flex flex-wrap items-center gap-3">
        <Link href={all ? "/admin/seviye-testi" : "/admin/seviye-testi?tumu=1"} className="secondary-button">{all ? L("Yalnızca e-postalılar", "Only with email") : L("Tüm sonuçlar", "All results")}</Link>
        <a href={`/api/admin/seviye-testi${all ? "?tumu=1" : ""}`} className="ghost-button"><Download size={16} aria-hidden="true" /> CSV</a>
      </div>
      <div className="dashboard-panel mt-4 overflow-x-auto">
        <table className="dashboard-table">
          <thead>
            <tr><th>{L("Tarih", "Date")}</th><th>{L("E-posta", "Email")}</th><th>{L("Haber izni", "News")}</th><th>{L("Test", "Test")}</th><th>{L("Sonuç", "Result")}</th><th>{L("Üye", "Member")}</th></tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <td className="whitespace-nowrap">{when(r.createdAt)}</td>
                <td className="font-bold text-[color:var(--foreground)]">{r.email ?? "—"}{r.email && !r.emailedAt ? <span className="ml-2 text-xs font-normal text-[color:var(--muted)]">{L("(gönderilmedi)", "(not sent)")}</span> : null}</td>
                <td>{r.email ? (r.marketingConsent ? L("Evet", "Yes") : L("Hayır", "No")) : "—"}</td>
                <td>{r.testName}</td>
                <td className="whitespace-nowrap">{r.cefr ? <b>{r.cefr} · </b> : null}{r.correct}/{r.total}</td>
                <td>{r.userId ? L("Evet", "Yes") : "—"}</td>
              </tr>
            ))}
            {rows.length === 0 ? <tr><td colSpan={6} className="text-center text-[color:var(--muted)]">{L("Henüz kayıt yok.", "Nothing yet.")}</td></tr> : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
