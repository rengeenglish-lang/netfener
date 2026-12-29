import Link from "next/link";
import { requireAdministrator } from "@/server/auth/context";
import type { Metadata } from "next";
import { listOrders } from "@/server/services/orders.service";
import { markOrderPaidAction } from "@/app/actions/admin-orders";
import { manageCommercialOrder } from "@/app/actions/commercial-checkout";
import { CommercialForm } from "@/components/checkout/CommercialForm";
import { formatTRY } from "@/lib/pricing";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return { title: t(locale, "Siparişler", "Orders") };
}

const STATUS_EN: Record<string, string> = { PENDING: "Pending", AWAITING_PAYMENT: "Awaiting payment", PAYMENT_REVIEW: "Payment received — needs review", PAID: "Paid", FAILED: "Failed", CANCELLED: "Cancelled", REFUNDED: "Refunded" };
const STATUS_LABEL: Record<string, { label: string; className: string }> = {
  PENDING: { label: "Beklemede", className: "bg-slate-100 text-slate-600" },
  AWAITING_PAYMENT: { label: "Ödeme Bekleniyor", className: "bg-[color:var(--accent-soft)] text-[color:var(--accent-strong)]" },
  PAYMENT_REVIEW: { label: "Ödeme alındı — inceleme gerekli", className: "bg-amber-100 text-amber-900" },
  PAID: { label: "Ödendi", className: "bg-[color:var(--success-soft)] text-[color:var(--success)]" },
  FAILED: { label: "Başarısız", className: "bg-[color:var(--danger-soft)] text-[color:var(--danger)]" },
  CANCELLED: { label: "İptal", className: "bg-slate-100 text-slate-500" },
  REFUNDED: { label: "İade Edildi", className: "bg-slate-100 text-slate-500" },
};

export default async function AdminOrdersPage() {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const actor = await requireAdministrator();
  const orders = await listOrders(actor.id);

  return (
    <div>
      <p className="eyebrow">{L("Yönetim", "Admin")}</p>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="page-title">{L("Siparişler", "Orders")}</h1>
        <Link href="/admin/orders/baski" className="ghost-button">{L("Baskı siparişleri", "Print orders")}</Link>
      </div>
      <div className="dashboard-panel mt-8 overflow-x-auto">
        <table className="dashboard-table">
          <thead>
            <tr><th>{L("Sipariş", "Order")}</th><th>{L("Müşteri", "Customer")}</th><th>{L("Ürünler", "Products")}</th><th>{L("Toplam", "Total")}</th><th>{L("Durum", "Status")}</th><th></th></tr>
          </thead>
          <tbody>
            {orders.map((order) => {
              const status = STATUS_LABEL[order.status] ?? STATUS_LABEL.PENDING;
              const customerName = order.user?.name ?? order.guestName ?? L("Misafir", "Guest");
              const customerEmail = order.user?.email ?? order.guestEmail ?? "—";
              return (
                <tr key={order.id}>
                  <td className="font-mono text-xs text-[color:var(--muted)]">
                    <Link href={`/admin/orders/${order.id}`} className="hover:underline">{order.id.slice(0, 10)}…</Link>
                  </td>
                  <td>
                    <p className="font-bold text-[color:var(--foreground)]">{customerName}</p>
                    <p className="text-xs text-[color:var(--muted)]">{customerEmail}{!order.user ? L(" (misafir)", " (guest)") : ""}</p>
                  </td>
                  <td className="max-w-xs text-sm">{order.items.map((item) => item.titleSnapshot).join(", ")}</td>
                  <td className="font-bold text-[color:var(--foreground)]">{formatTRY(String(order.total))}</td>
                  <td>
                    <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-bold ${status.className}`}>{L(status.label, STATUS_EN[order.status] ?? status.label)}</span>
                  </td>
                  <td className="whitespace-nowrap">
                    {order.status === "AWAITING_PAYMENT" || order.status === "PENDING" ? (
                      order.commercialKind ? (
                      <CommercialForm action={manageCommercialOrder} label={L("Gerçek Ödemeyi Onayla", "Confirm the real payment")}>
                        <input type="hidden" name="orderId" value={order.id} /><input type="hidden" name="operation" value="approve" />
                        <p className="text-xs">{L("Yalnızca alınmış ve doğrulanmış ödemeleri onaylayın.", "Only confirm payments that have been received and checked.")}</p>
                      </CommercialForm>
                      ) : (
                      <form action={async () => { "use server"; await markOrderPaidAction(order.id); }} className="inline">
                        <button type="submit" className="ghost-button">{L("Ödemeyi Onayla", "Confirm payment")}</button>
                      </form>
                      )
                    ) : null}
                    {order.commercialKind && ["AWAITING_PAYMENT", "PAID", "PAYMENT_REVIEW"].includes(order.status) ? <details className="mt-3"><summary className="cursor-pointer">{L("İptal / iade kaydı", "Record a cancellation / refund")}</summary><CommercialForm action={manageCommercialOrder} label={L("Kaydı Güncelle", "Update the record")}>
                      <input type="hidden" name="orderId" value={order.id} />
                      <label className="block">{L("İşlem", "Action")}<select name="operation" className="block rounded border p-2">{order.status === "AWAITING_PAYMENT" ? <><option value="CANCELLED">{L("Talebi iptal et", "Cancel the request")}</option><option value="FAILED">{L("Başarısız ödeme", "Failed payment")}</option></> : <option value="REFUNDED">{L("Gerçekleşmiş iadeyi kaydet", "Record a completed refund")}</option>}</select></label>
                      <label className="block">{L("Gerekçe", "Reason")}<input name="reason" required minLength={3} maxLength={2000} className="block rounded border p-2" /></label><p className="text-xs">{L("Bu işlem bankadan para iadesi başlatmaz. İadeyi önce ödeme kanalı üzerinden tamamlayın.", "This does not start a bank refund. Complete the refund through the payment channel first.")}</p>
                    </CommercialForm></details> : null}
                    <Link href={`/admin/orders/${order.id}`} className="ghost-button">{L("Detay", "Details")}</Link>
                  </td>
                </tr>
              );
            })}
            {orders.length === 0 ? (
              <tr><td colSpan={6} className="py-8 text-center text-slate-400">{L("Henüz sipariş yok.", "No orders yet.")}</td></tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
