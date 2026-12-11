import type { Metadata } from "next";
import { db } from "@/server/db";
import { markLeadContactedAction, markLeadClosedAction } from "@/app/actions/admin-leads";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return { title: t(locale, "Gelen Talepler", "Incoming Requests") };
}

export default async function AdminLeadsPage() {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const leads = await db.callbackRequest.findMany({ include: { examType: true }, orderBy: { createdAt: "desc" } });

  return (
    <div>
      <p className="eyebrow">{L("Yönetim", "Admin")}</p>
      <h1 className="page-title">{L("Gelen Talepler", "Incoming requests")}</h1>
      <div className="dashboard-panel mt-8 overflow-x-auto">
        <table className="dashboard-table">
          <thead>
            <tr><th>{L("Ad Soyad", "Full name")}</th><th>{L("Telefon", "Phone")}</th><th>{L("Sınav", "Exam")}</th><th>{L("Durum", "Status")}</th><th></th></tr>
          </thead>
          <tbody>
            {leads.map((lead) => (
              <tr key={lead.id}>
                <td className="font-bold text-[color:var(--foreground)]">{lead.name}</td>
                <td>{lead.phone}</td>
                <td>{lead.examType?.name ?? "—"}</td>
                <td>
                  <span className={`status rounded-full border px-3 py-1 text-xs font-bold ${lead.status === "NEW" ? "border-[color:var(--accent)] bg-[color:var(--accent-soft)] text-[color:var(--accent-strong)]" : "border-[color:var(--border)] bg-slate-50 text-slate-500"}`}>
                    {lead.status === "NEW" ? L("Yeni", "New") : lead.status === "CONTACTED" ? L("Arandı", "Contacted") : L("Kapatıldı", "Closed")}
                  </span>
                </td>
                <td className="whitespace-nowrap">
                  {lead.status === "NEW" ? (
                    <form action={async () => { "use server"; await markLeadContactedAction(lead.id); }} className="inline">
                      <button type="submit" className="ghost-button">{L("Arandı olarak işaretle", "Mark as contacted")}</button>
                    </form>
                  ) : null}
                  {lead.status !== "CLOSED" ? (
                    <form action={async () => { "use server"; await markLeadClosedAction(lead.id); }} className="inline">
                      <button type="submit" className="ghost-button text-[color:var(--danger)]">Kapat</button>
                    </form>
                  ) : null}
                </td>
              </tr>
            ))}
            {leads.length === 0 ? (
              <tr><td colSpan={5} className="py-8 text-center text-slate-400">{L("Henüz talep yok.", "No requests yet.")}</td></tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
