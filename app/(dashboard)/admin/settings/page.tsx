import type { Metadata } from "next";
import { requireOwner } from "@/server/auth/context";
import { getTryToUsdRate, getWheelEnabled } from "@/server/services/settings.service";
import { TryUsdRateForm } from "@/components/admin/TryUsdRateForm";
import { WheelToggleForm } from "@/components/admin/WheelToggleForm";
import { HubspotBackfillForm } from "@/components/admin/HubspotBackfillForm";
import { hubspotBackfillStatus } from "@/server/services/wheel.service";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return { title: t(locale, "Ödeme Ayarları", "Payment Settings") };
}

export default async function AdminSettingsPage() {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  await requireOwner();
  const rate = await getTryToUsdRate();
  const [wheelEnabled, hubspot] = await Promise.all([getWheelEnabled(), hubspotBackfillStatus()]);

  return (
    <div>
      <p className="eyebrow">{L("Yönetim", "Admin")}</p>
      <h1 className="page-title">{L("Ödeme Ayarları", "Payment settings")}</h1>
      <p className="page-copy">{L("PayPal ödemeleri için kullanılan TL → USD dönüşüm kuru.", "The TRY → USD exchange rate used for PayPal payments.")}</p>
      <div className="mt-8">
        <TryUsdRateForm currentRate={String(rate)} />
      </div>
      <h2 className="page-title mt-12 !text-2xl">{L("Çark (indirim popup’ı)", "Wheel (discount popup)")}</h2>
      <p className="page-copy">{L("Ziyaretçilere gösterilen çarkı açar veya kapatır.", "Turns the wheel shown to visitors on or off.")}</p>
      <div className="mt-6">
        <WheelToggleForm initialEnabled={wheelEnabled} />
      </div>
      <h2 className="page-title mt-12 !text-2xl">{L("Çark katılımcıları → HubSpot", "Wheel entrants → HubSpot")}</h2>
      <p className="page-copy">{L("Yeni katılımcılar HubSpot pazarlama kişilerine otomatik eklenir. Anahtar eklenmeden önce katılanları buradan gönderin.", "New entrants are added to HubSpot marketing contacts automatically. Send the ones who entered before the token was set from here.")}</p>
      <div className="mt-6">
        <HubspotBackfillForm configured={hubspot.configured} pending={hubspot.pending} synced={hubspot.synced} />
      </div>
    </div>
  );
}
