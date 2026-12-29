import { isAdmin } from "@/lib/roles";
import type { Metadata } from "next";
import Link from "next/link";
import { forbidden } from "next/navigation";
import { CheckCircle2, CloudOff, ExternalLink, FileText } from "lucide-react";
import { requireStaff } from "@/server/auth/context";
import { driveFileLink, driveRedirectUri, driveStatus } from "@/server/google/drive";
import { getInvoiceSettings, listInvoices } from "@/server/services/invoices.service";
import { InvoiceSettingsForm } from "@/components/admin/invoices/InvoiceSettingsForm";
import { backfillInvoicesAction, disconnectDriveAction, setEtimsNumberAction, syncInvoiceAction, syncInvoicesAction } from "@/app/actions/admin-invoices";
import { db } from "@/server/db";
import { formatTRY } from "@/lib/pricing";
import { intlLocale, t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return { title: t(locale, "Faturalar", "Invoices") };
}

const DRIVE_MESSAGES: Record<string, [string, string]> = {
  bagli: ["Google Drive bağlandı. Bekleyen faturalar arşivleniyor.", "Google Drive is connected. Waiting invoices are being archived."],
  hata: ["Google Drive bağlantısı tamamlanamadı. Tekrar deneyin.", "The Google Drive connection could not be completed. Please try again."],
  "ayar-eksik": ["Önce Vercel'e GOOGLE_DRIVE_CLIENT_ID ve GOOGLE_DRIVE_CLIENT_SECRET eklenmeli (aşağıdaki adımlar).", "First add GOOGLE_DRIVE_CLIENT_ID and GOOGLE_DRIVE_CLIENT_SECRET to Vercel (steps below)."],
};

export default async function AdminInvoicesPage({ searchParams }: { searchParams: Promise<{ drive?: string }> }) {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const user = await requireStaff();
  if (!isAdmin(user.role)) forbidden();
  const { drive: driveParam } = await searchParams;
  const [drive, settings, invoices, unbilled] = await Promise.all([
    driveStatus(),
    getInvoiceSettings(),
    listInvoices(),
    db.order.count({ where: { status: "PAID", invoice: null } }),
  ]);
  const pending = invoices.filter((i) => i.driveDirty).length;
  const date = (d: Date) => d.toLocaleDateString(intlLocale(locale), { timeZone: "Europe/Istanbul" });

  return (
    <div className="space-y-10">
      <div>
        <p className="eyebrow">{L("Yönetim", "Admin")}</p>
        <h1 className="page-title">{L("Faturalar", "Invoices")}</h1>
        <p className="page-copy">
          {L("Her ödenen sipariş için otomatik numaralı fatura (NF-yıl-sıra) kesilir. Faturalar sitede saklanır, öğrenci Siparişlerim sayfasından indirir ve Google Drive’da her müşteri için ayrı klasöre arşivlenir. Şirket Kenya’da kayıtlı olduğu için Türkiye e-Fatura/e-Arşiv (GİB) sistemi kullanılmaz.", "Every paid order gets an automatically numbered invoice (NF-year-number). Invoices are kept on the site, students download them from My orders, and they are archived in Google Drive in a separate folder for each customer. The company is registered in Kenya, so Turkey’s e-Fatura/e-Arşiv (GİB) system is not used.")}
        </p>
        {driveParam && DRIVE_MESSAGES[driveParam] ? <p className="mt-3 rounded-lg bg-[color:var(--canvas)] px-4 py-2 text-sm font-semibold">{L(...DRIVE_MESSAGES[driveParam])}</p> : null}
      </div>

      <section className="space-y-3">
        <h2 className="section-title !text-lg">{L("Google Drive arşivi", "Google Drive archive")}</h2>
        {drive.connected ? (
          <div className="panel flex flex-wrap items-center gap-3">
            <CheckCircle2 className="text-emerald-600" size={20} aria-hidden="true" />
            <p className="flex-1 text-sm">
              {L("Bağlı hesap", "Connected account")}: <strong>{drive.account || L("Google hesabı", "Google account")}</strong> — {L("klasör", "folder")}: <strong>Netfener Faturalar</strong>
              {pending ? L(` · ${pending} fatura arşivlenmeyi bekliyor`, ` · ${pending} invoice(s) waiting to be archived`) : L(" · tüm faturalar arşivde", " · all invoices archived")}
            </p>
            {pending ? (
              <form action={syncInvoicesAction}><button className="secondary-button text-xs">{L("Şimdi arşivle", "Archive now")}</button></form>
            ) : null}
            <form action={disconnectDriveAction}><button className="ghost-button text-xs">{L("Bağlantıyı kes", "Disconnect")}</button></form>
          </div>
        ) : drive.clientConfigured ? (
          <div className="panel flex flex-wrap items-center gap-3">
            <CloudOff className="text-amber-600" size={20} aria-hidden="true" />
            <p className="flex-1 text-sm">{L("Drive bağlı değil. Faturalar sitede saklanıyor; bağladığınızda hepsi Drive’a aktarılır.", "Drive is not connected. Invoices are kept on the site; once you connect, they are all copied to Drive.")}</p>
            <a href="/api/admin/google-drive/connect" className="primary-button text-sm">{L("Google Drive’ı bağla", "Connect Google Drive")}</a>
          </div>
        ) : (
          <div className="panel space-y-2 text-sm">
            <p className="font-bold">{L("Drive bağlantısı için bir kerelik kurulum gerekli:", "Connecting Drive needs a one-time setup:")}</p>
            <ol className="list-decimal space-y-1 pl-5">
              {locale === "en" ? (
                <>
                  <li>console.cloud.google.com → new project → enable the <strong>Google Drive API</strong>.</li>
                  <li>OAuth consent screen: External, app name “Netfener”, scope <code>drive.file</code>; then <strong>Publish app</strong> (in Testing mode the connection drops after 7 days).</li>
                  <li>Credentials → OAuth client ID → Web application. Authorised redirect URI: <code>{driveRedirectUri()}</code></li>
                  <li>Vercel → Settings → Environment Variables: add <code>GOOGLE_DRIVE_CLIENT_ID</code> and <code>GOOGLE_DRIVE_CLIENT_SECRET</code> (Production) and redeploy.</li>
                  <li>Come back to this page, click “Connect Google Drive” and choose the Gmail account the invoices should go to.</li>
                </>
              ) : (
                <>
                  <li>console.cloud.google.com → yeni proje → <strong>Google Drive API</strong>’yi etkinleştirin.</li>
                  <li>OAuth consent screen: External, uygulama adı “Netfener”, kapsam <code>drive.file</code>; ardından <strong>Publish app</strong> (Testing modunda bağlantı 7 günde düşer).</li>
                  <li>Credentials → OAuth client ID → Web application. Yetkili yönlendirme URI’si: <code>{driveRedirectUri()}</code></li>
                  <li>Vercel → Settings → Environment Variables: <code>GOOGLE_DRIVE_CLIENT_ID</code> ve <code>GOOGLE_DRIVE_CLIENT_SECRET</code> (Production) ekleyip yeniden deploy edin.</li>
                  <li>Bu sayfaya dönüp “Google Drive’ı bağla”ya tıklayın ve faturaların duracağı Gmail hesabını seçin.</li>
                </>
              )}
            </ol>
          </div>
        )}
      </section>

      <section className="space-y-3">
        <h2 className="section-title !text-lg">{L("Faturada görünen şirket bilgileri", "Company details shown on invoices")}</h2>
        <InvoiceSettingsForm seller={settings.seller} taxRate={settings.taxRate} />
      </section>

      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="section-title !text-lg">{L("Kesilen faturalar", "Issued invoices")} ({invoices.length})</h2>
          {unbilled ? (
            <form action={backfillInvoicesAction}>
              <button className="secondary-button text-xs">{L(`Eski ${unbilled} ödenmiş sipariş için fatura kes`, `Issue invoices for ${unbilled} older paid order(s)`)}</button>
            </form>
          ) : null}
        </div>
        {invoices.length ? (
          <div className="overflow-x-auto rounded-2xl border border-[color:var(--border)] bg-white">
            <table className="w-full text-sm">
              <thead className="bg-[color:var(--canvas)] text-left text-xs uppercase tracking-wide text-[color:var(--muted)]">
                <tr><th className="p-3">{L("No", "No.")}</th><th className="p-3">{L("Tarih", "Date")}</th><th className="p-3">{L("Müşteri", "Customer")}</th><th className="p-3 text-right">{L("Tutar", "Amount")}</th><th className="p-3">Drive</th><th className="p-3">{L("KRA eTIMS no", "KRA eTIMS no.")}</th></tr>
              </thead>
              <tbody className="divide-y divide-[color:var(--border)]">
                {invoices.map((inv) => {
                  const buyer = inv.buyer as { name?: string; email?: string };
                  return (
                    <tr key={inv.id} className={inv.status === "VOID" ? "text-[color:var(--muted)] line-through" : undefined}>
                      <td className="p-3 font-semibold">
                        <Link href={`/api/invoices/${inv.id}`} target="_blank" className="inline-flex items-center gap-1 hover:underline"><FileText size={14} aria-hidden="true" />{inv.number}</Link>
                        {inv.status === "VOID" ? <span className="ml-2 rounded bg-rose-100 px-1.5 text-xs text-rose-700 no-underline">{L("İPTAL", "VOID")}</span> : null}
                      </td>
                      <td className="p-3">{date(inv.issuedAt)}</td>
                      <td className="p-3">{buyer.name}<br /><span className="text-xs text-[color:var(--muted)]">{buyer.email}</span></td>
                      <td className="p-3 text-right">{formatTRY(String(inv.total))}</td>
                      <td className="p-3">
                        {inv.driveFileId && !inv.driveDirty ? (
                          <a href={driveFileLink(inv.driveFileId)} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-[color:var(--brand)] hover:underline">{L("Aç", "Open")} <ExternalLink size={12} aria-hidden="true" /></a>
                        ) : (
                          <form action={syncInvoiceAction.bind(null, inv.id)} className="inline">
                            <button className="text-xs font-bold text-amber-700 hover:underline" title={inv.driveError ?? undefined} disabled={!drive.connected}>{drive.connected ? L("Yükle", "Upload") : L("Bekliyor", "Waiting")}</button>
                          </form>
                        )}
                      </td>
                      <td className="p-3">
                        <form action={setEtimsNumberAction.bind(null, inv.id)} className="flex gap-1">
                          <input name="etims" defaultValue={inv.etimsNumber ?? ""} className="auth-input !py-1 text-xs" placeholder="—" aria-label={L(`${inv.number} eTIMS numarası`, `${inv.number} eTIMS number`)} />
                          <button className="ghost-button text-xs">{L("Kaydet", "Save")}</button>
                        </form>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-sm text-[color:var(--muted)]">{L("Henüz fatura yok. İlk ödenen siparişte otomatik oluşturulur.", "No invoices yet. One is created automatically for the first paid order.")}</p>
        )}
      </section>
    </div>
  );
}
