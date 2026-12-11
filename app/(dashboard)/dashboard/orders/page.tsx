import type { Metadata } from "next";
import { getAuthContext } from "@/server/auth/context";
import { db } from "@/server/db";
import { formatTRY } from "@/lib/pricing";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return { title: t(locale, "Siparişlerim", "My Orders") };
}

const STATUS_EN: Record<string, string> = { PENDING: "Pending", AWAITING_PAYMENT: "Awaiting payment", PAID: "Paid", FAILED: "Failed", CANCELLED: "Cancelled", REFUNDED: "Refunded" };

const STATUS: Record<string, string> = {
  PENDING: "Beklemede",
  AWAITING_PAYMENT: "Ödeme bekleniyor",
  PAID: "Ödendi",
  FAILED: "Başarısız",
  CANCELLED: "İptal edildi",
  REFUNDED: "İade edildi",
};

export default async function OrdersPage() {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const user = await getAuthContext();
  if (!user) return null;
  const orders = await db.order.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    include: { items: true, invoice: { select: { id: true, number: true, status: true } } },
  });

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6">
      <p className="eyebrow">{L("Hesabınız", "Your account")}</p>
      <h1 className="page-title">{L("Siparişlerim", "My orders")}</h1>
      <section className="dashboard-panel mt-6">
        {orders.length ? (
          <ul className="divide-y divide-[color:var(--border)]">
            {orders.map((order) => (
              <li key={order.id} className="flex flex-col gap-3 py-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0 sm:flex-1">
                  <p className="text-sm font-bold">{order.items.map((i) => i.titleSnapshot).join(", ")}</p>
                  <p className="mt-2 text-xs text-[color:var(--muted)]">{(locale === "en" ? STATUS_EN : STATUS)[order.status] ?? L("Beklemede", "Pending")}</p>
                </div>
                <div className="flex items-center justify-between gap-4 sm:justify-end">
                  <strong className="text-sm">{formatTRY(String(order.total))}</strong>
                  {order.invoice ? (
                    <a href={`/api/invoices/${order.invoice.id}`} target="_blank" rel="noreferrer" className="ghost-button text-xs" title={order.invoice.number}>
                      {order.invoice.status === "VOID" ? L("Fatura (iptal)", "Invoice (void)") : L("Faturayı indir", "Download invoice")}
                    </a>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm leading-7 text-[color:var(--muted)]">
            {L("Henüz bir siparişiniz yok. Seçtiğiniz kaynakların ve derslerin sipariş durumu burada görünür.", "You have no orders yet. The status of the resources and lessons you order appears here.")}
          </p>
        )}
      </section>
    </div>
  );
}
