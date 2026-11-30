import type { Metadata } from "next";
import { getRevenueSummary, getOrderStatusBreakdown, getWeakestTopicsPlatformWide, getTopProductsByRevenue } from "@/server/services/admin-analytics.service";
import { formatTRY } from "@/lib/pricing";
import { getAuthContext } from "@/server/auth/context";
import { getCampaignRegistrationReport } from "@/server/services/acquisition-report.service";

export const metadata: Metadata = { title: "Analitik" };

const STATUS_LABEL: Record<string, string> = {
  PENDING: "Beklemede",
  AWAITING_PAYMENT: "Ödeme Bekleniyor",
  PAID: "Ödendi",
  FAILED: "Başarısız",
  CANCELLED: "İptal",
  REFUNDED: "İade Edildi",
};

export default async function AdminAnalyticsPage() {
  const actor = await getAuthContext();
  const campaigns = actor?.role === "ADMIN" || actor?.role === "SUPER_ADMIN" ? await getCampaignRegistrationReport() : null;
  const [revenue, statusBreakdown, weakestTopics, topProducts] = await Promise.all([
    getRevenueSummary(30),
    getOrderStatusBreakdown(),
    getWeakestTopicsPlatformWide(5),
    getTopProductsByRevenue(5),
  ]);

  return (
    <div>
      <p className="eyebrow">Yönetim</p>
      <h1 className="page-title">Analitik</h1>

      {campaigns ? <section className="dashboard-panel mt-8">
        <h2 className="section-title !text-lg">Kampanyalardan Gelen Yeni Üyeler</h2>
        <p className="mt-2 text-sm text-[color:var(--muted)]">Son {campaigns.days} gün içinde kampanya etiketli kayıt bağlantısından e-posta kayıt formuyla oluşturulan hesaplar. Google ile üyelik bu rapora dahil değildir. Aktif öğrenci: kayıt sonrası en az bir pratik, deneme veya seviye tespitine başlayan üye. Meta raporu değildir; ziyaret ve tıklama sayısı içermez.</p>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead><tr className="border-b border-[color:var(--border)]"><th className="py-3 pr-4">Kaynak / kampanya</th><th className="px-3 py-3">Kayıt</th><th className="px-3 py-3">Aktif öğrenci</th><th className="px-3 py-3">Ödeme yapan</th></tr></thead>
            <tbody>{campaigns.items.map((row) => <tr key={JSON.stringify([row.utm_source, row.utm_medium, row.utm_campaign, row.utm_content])} className="border-b border-[color:var(--border)]">
              <th scope="row" className="py-3 pr-4 font-medium"><span className="block">{row.utm_source} / {row.utm_medium}</span><span className="block break-all text-[color:var(--muted)]">{row.utm_campaign}{row.utm_content ? ` · ${row.utm_content}` : ""}</span></th>
              <td className="px-3 py-3">{row.registrations}</td><td className="px-3 py-3">{row.activatedLearners}</td><td className="px-3 py-3">{row.payingCustomers}</td>
            </tr>)}</tbody>
          </table>
        </div>
        {!campaigns.items.length ? <p className="mt-4 text-sm text-[color:var(--muted)]">Henüz etiketli bağlantıdan tamamlanmış kayıt yok. Bu ölçüm yeni kayıtlarda başlar; önceki reklamın sonuçlarını geriye dönük göstermez.</p> : null}
        {campaigns.truncated ? <p className="mt-3 text-sm text-[color:var(--muted)]">Raporun veri sınırına ulaşıldı; sayılar kısmi sonuçlardır.</p> : null}
      </section> : null}

      <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-[color:var(--border)] bg-white p-5">
          <p className="text-3xl font-extrabold text-[color:var(--brand)]">{formatTRY(String(revenue.recentRevenue))}</p>
          <p className="mt-1 text-sm font-semibold text-[color:var(--muted)]">Son {revenue.days} Gün Gelir</p>
        </div>
        <div className="rounded-2xl border border-[color:var(--border)] bg-white p-5">
          <p className="text-3xl font-extrabold text-[color:var(--brand)]">{revenue.recentOrderCount}</p>
          <p className="mt-1 text-sm font-semibold text-[color:var(--muted)]">Son {revenue.days} Gün Ödenen Sipariş</p>
        </div>
        <div className="rounded-2xl border border-[color:var(--border)] bg-white p-5">
          <p className="text-3xl font-extrabold text-[color:var(--brand)]">{formatTRY(String(revenue.allTimeRevenue))}</p>
          <p className="mt-1 text-sm font-semibold text-[color:var(--muted)]">Toplam Gelir</p>
        </div>
        <div className="rounded-2xl border border-[color:var(--border)] bg-white p-5">
          <p className="text-3xl font-extrabold text-[color:var(--brand)]">{revenue.allTimeOrderCount}</p>
          <p className="mt-1 text-sm font-semibold text-[color:var(--muted)]">Toplam Ödenen Sipariş</p>
        </div>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <section className="dashboard-panel">
          <h2 className="section-title !text-lg">Sipariş Durumu Dağılımı</h2>
          <ul className="mt-4 divide-y divide-[color:var(--border)]">
            {statusBreakdown.map((row) => (
              <li key={row.status} className="flex items-center justify-between py-3 text-sm">
                <span className="font-semibold">{STATUS_LABEL[row.status] ?? row.status}</span>
                <span className="font-bold text-[color:var(--foreground)]">{row.count}</span>
              </li>
            ))}
            {statusBreakdown.length === 0 ? <li className="py-3 text-sm text-[color:var(--muted)]">Henüz sipariş yok.</li> : null}
          </ul>
        </section>

        <section className="dashboard-panel">
          <h2 className="section-title !text-lg">En Çok Kazandıran Ürünler</h2>
          <ul className="mt-4 divide-y divide-[color:var(--border)]">
            {topProducts.map((product) => (
              <li key={product.title} className="flex items-center justify-between gap-3 py-3 text-sm">
                <span className="max-w-[60%] truncate font-semibold">{product.title}</span>
                <span className="text-right">
                  <span className="block font-bold text-[color:var(--foreground)]">{formatTRY(String(product.revenue))}</span>
                  <span className="block text-xs text-[color:var(--muted)]">{product.orderCount} sipariş</span>
                </span>
              </li>
            ))}
            {topProducts.length === 0 ? <li className="py-3 text-sm text-[color:var(--muted)]">Henüz ödenmiş sipariş yok.</li> : null}
          </ul>
        </section>
      </div>

      <section className="dashboard-panel mt-6">
        <h2 className="section-title !text-lg">En Çok Zorlanılan Konular (Platform Geneli)</h2>
        <p className="mt-1 text-sm text-[color:var(--muted)]">En az 3 sonucu olan konular arasından, en düşük ortalama doğruluğa sahip olanlar.</p>
        <ul className="mt-4 divide-y divide-[color:var(--border)]">
          {weakestTopics.map((row) => (
            <li key={row.topic.id} className="flex items-center justify-between gap-3 py-3 text-sm">
              <span className="font-semibold">{row.topic.name}</span>
              <span className="text-right">
                <span className="block font-bold text-[color:var(--danger)]">%{Math.round(row.avgAccuracy * 100)}</span>
                <span className="block text-xs text-[color:var(--muted)]">{row.sampleSize} sonuç</span>
              </span>
            </li>
          ))}
          {weakestTopics.length === 0 ? <li className="py-3 text-sm text-[color:var(--muted)]">Henüz yeterli veri yok.</li> : null}
        </ul>
      </section>
    </div>
  );
}
