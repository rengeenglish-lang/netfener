import type { Metadata } from "next";
import Link from "next/link";
import { getAuthContext } from "@/server/auth/context";
import { listMySpeaking } from "@/server/services/ielts-speaking.service";
import { SpeakingStatus, speakingTestTitle } from "@/components/ielts/SpeakingSubmissionParts";
import { intlLocale, t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return { title: t(locale, "IELTS Speaking Değerlendirmelerim", "My IELTS Speaking Assessments") };
}

export default async function MySpeakingPage() {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const user = await getAuthContext();
  if (!user) return null;
  const submissions = await listMySpeaking(user.id);
  const date = new Intl.DateTimeFormat(intlLocale(locale), { dateStyle: "medium" });

  return (
    <div>
      <p className="eyebrow">IELTS</p>
      <h1 className="page-title">{L("Speaking değerlendirmelerim", "My speaking assessments")}</h1>
      <p className="page-copy">{L("IELTS test kütüphanesindeki Speaking bölümlerini öğretmene gönderdiğinde, sonuçların burada görünür.", "When you send Speaking sections from the IELTS test library to a teacher, your results appear here.")}</p>
      <div className="dashboard-panel mt-8 overflow-x-auto">
        <table className="dashboard-table">
          <thead>
            <tr><th>Test</th><th>{L("Gönderim", "Submitted")}</th><th>{L("Durum", "Status")}</th><th>Band</th><th></th></tr>
          </thead>
          <tbody>
            {submissions.map((s) => (
              <tr key={s.id}>
                <td className="font-bold text-[color:var(--foreground)]">{speakingTestTitle(s.testId)}</td>
                <td>{date.format(s.submittedAt)}</td>
                <td><SpeakingStatus status={s.status} /></td>
                <td className="font-black">{s.overall?.toFixed(1) ?? "—"}</td>
                <td><Link href={`/dashboard/ielts-speaking/${s.id}`} className="ghost-button">{L("Görüntüle", "View")}</Link></td>
              </tr>
            ))}
            {submissions.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-8 text-center text-slate-400">
                  {L("Henüz gönderim yok.", "No submissions yet.")} <Link href="/ielts/testler" className="font-bold text-[color:var(--accent)] underline">{L("Bir Speaking testi çöz", "Take a Speaking test")}</Link>
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
