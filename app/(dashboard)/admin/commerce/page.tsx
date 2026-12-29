import { requireAdministrator } from "@/server/auth/context";
import { db } from "@/server/db";
import { CommercialForm } from "@/components/checkout/CommercialForm";
import { configureSalesAction } from "@/app/actions/commercial-checkout";
import { formatTRY } from "@/lib/pricing";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";
const labels: Record<string, [string, string]> = { MONTHLY: ["Aylık", "Monthly"], QUARTERLY: ["3 aylık", "3 months"], SIX_MONTH: ["6 aylık", "6 months"], ANNUAL: ["Yıllık", "Yearly"] };
export default async function CommerceSettings() {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  await requireAdministrator();
  const [prices, cohorts] = await Promise.all([db.commercialPrice.findMany({ orderBy: [{ kind: "asc" }, { amountMinor: "asc" }] }), db.programmeCohort.findMany({ where: { status: { in: ["OPEN", "CLOSED", "DRAFT"] } }, take: 100, orderBy: { startsAt: "asc" } })]);
  return <div className="space-y-6"><h1 className="page-title">{L("Üyelik Satış Ayarları", "Membership sales settings")}</h1><p>{L("Satışlar varsayılan olarak kapalıdır. Premium için çalışan araçlar, gruplar için yayımlanmış müfredat gerekir. Mevcut ödemelerin süreleri değişmez.", "Sales are closed by default. Premium needs working tools; groups need a published curriculum. The terms of existing payments do not change.")}</p>
    <div className="grid gap-4 sm:grid-cols-2">{prices.map((price) => <section className="dashboard-panel p-5" key={price.id}><h2 className="mb-4 font-bold">{price.kind === "GROUP" ? L("Grup", "Group") : "Premium"} — {labels[price.interval] ? L(labels[price.interval][0], labels[price.interval][1]) : price.interval} — {formatTRY((price.amountMinor/100).toFixed(2))}</h2><CommercialForm action={configureSalesAction} label={L("Kaydet", "Save")}>
      <input type="hidden" name="kind" value={price.kind} /><input type="hidden" name="interval" value={price.interval} />
      <label className="flex gap-3"><input type="checkbox" name="enabled" defaultChecked={price.checkoutEnabled} />{L("Satışa açık", "On sale")}</label>
    </CommercialForm></section>)}</div>
    <h2 className="text-xl font-bold">{L("Grup ödeme kuralları", "Group payment rules")}</h2>{!cohorts.length ? <p>{L("Henüz yapılandırılacak grup yok.", "No groups to set up yet.")}</p> : null}
    {cohorts.map((c) => <section className="dashboard-panel p-5" key={c.id}><h3 className="mb-4 font-bold">{c.title}</h3><CommercialForm action={configureSalesAction} label={L("Grup Ayarlarını Kaydet", "Save group settings")}>
      <input type="hidden" name="cohortId" value={c.id} /><label className="flex gap-3"><input type="checkbox" name="enabled" defaultChecked={c.salesEnabled} />{L("Satışa açık", "On sale")}</label>
      <label className="block">{L("Ödeme sonrası ek erişim süresi (gün)", "Extra access after payment (days)")}<input className="ml-3 rounded border p-2" name="graceDays" type="number" min="0" max="30" defaultValue={c.graceDays} required /></label>
      <label className="block">{L("Geçici kontenjan süresi (dakika)", "Seat hold time (minutes)")}<input className="ml-3 rounded border p-2" name="seatHoldMinutes" type="number" min="5" max="10080" defaultValue={c.seatHoldMinutes} required /></label>
    </CommercialForm></section>)}
  </div>;
}
