import { isOwner } from "@/lib/roles";
import { forbidden, redirect } from "next/navigation";
import { getAuthContext } from "@/server/auth/context";
import { SeoNav } from "@/components/admin/seo/SeoNav";
import { EmergencyStopButton } from "@/components/admin/seo/SeoAutomationControls";
import { readAutomation } from "@/server/services/seo/automation.service";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";
export const metadata = {
  title: "SEO Autopilot",
  robots: { index: false, follow: false },
};
export default async function SeoLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const actor = await getAuthContext();
  if (!actor) redirect("/sign-in");
  if (!isOwner(actor.role)) forbidden();
  const automation = await readAutomation();
  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="eyebrow">{L("Netfener · Yönetim", "Netfener · Admin")}</p>
          <h1 className="page-title">SEO Autopilot</h1>
          <p className="page-copy">
            {L("İçerik, öğrenci faydası ve dönüşüm için ortak çalışma alanı.", "A shared workspace for content, student value and conversion.")}
          </p>
        </div>
        <EmergencyStopButton stopped={automation.state.emergencyStop} revision={automation.revision} />
      </header>
      {automation.state.emergencyStop ? (
        <p role="alert" className="rounded-xl border border-[color:var(--danger)] p-4 text-sm font-bold">
          {L("ACİL DURDURMA etkin: arka plan işleri ve zamanlanmış otomatik yayın çalışmıyor.", "EMERGENCY STOP is on: background jobs and scheduled automatic publishing are not running.")}
        </p>
      ) : null}
      <p className="text-sm text-[color:var(--muted)]">
        {L("Makale üretimi ve otomatik yayın yalnızca Otomasyon sayfasındaki anahtarlar açıksa çalışır (varsayılan: kapalı). Diğer tüm yazılar sizin onayınızla yayınlanır.", "Article generation and automatic publishing only run when the switches on the Automation page are on (off by default). Every other post is published with your approval.")}
      </p>
      <SeoNav />
      {children}
    </div>
  );
}
