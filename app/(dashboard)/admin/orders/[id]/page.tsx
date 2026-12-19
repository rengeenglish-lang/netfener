import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getOrderForAdmin } from "@/server/services/orders.service";
import { markOrderPaidAction, markOrderCancelledAction, markOrderRefundedAction } from "@/app/actions/admin-orders";
import { formatTRY } from "@/lib/pricing";
import { formatShippingAddress, parseShippingAddress } from "@/lib/shipping";
import { intlLocale, t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return { title: t(locale, "Sipariş Detayı", "Order Details") };
}

const STATUS_EN: Record<string, string> = { PENDING: "Pending", AWAITING_PAYMENT: "Awaiting payment", PAYMENT_REVIEW: "Payment received — needs review", PAID: "Paid", FAILED: "Failed", CANCELLED: "Cancelled", REFUNDED: "Refunded" };
const STATUS_LABEL: Record<string, { label: string; className: string }> = {
  PENDING: { label: "Beklemede", className: "bg-slate-100 text-slate-600" },
  AWAITING_PAYMENT: { label: "Ödeme Bekleniyor", className: "bg-[color:var(--accent-soft)] text-[color:var(--accent-strong)]" },
  PAID: { label: "Ödendi", className: "bg-[color:var(--success-soft)] text-[color:var(--success)]" },
  FAILED: { label: "Başarısız", className: "bg-[color:var(--danger-soft)] text-[color:var(--danger)]" },
  CANCELLED: { label: "İptal", className: "bg-slate-100 text-slate-500" },
  REFUNDED: { label: "İade Edildi", className: "bg-slate-100 text-slate-500" },
};

type Props = { params: Promise<{ id: string }> };

export default async function AdminOrderDetailPage({ params }: Props) {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const { id } = await params;
  const order = await getOrderForAdmin(id);
  if (!order) notFound();

  const status = STATUS_LABEL[order.status] ?? STATUS_LABEL.PENDING;
  const customerName = order.user?.name ?? order.guestName ?? L("Misafir", "Guest");
  const customerEmail = order.user?.email ?? order.guestEmail ?? "—";
  const canCancel = order.status === "PENDING" || order.status === "AWAITING_PAYMENT";
  const canMarkPaid = canCancel;
  const canRefund = order.status === "PAID";
  const shippingAddress = parseShippingAddress(order.shippingAddress);

  return (
    <div>
      <p className="eyebrow">
        <Link href="/admin/orders" className="hover:underline">{L("Siparişler", "Orders")}</Link> › {id.slice(0, 10)}…
      </p>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="page-title">{L("Sipariş Detayı", "Order Details")}</h1>
        <div className="flex items-center gap-2">
          <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-bold ${status.className}`}>{L(status.label, STATUS_EN[order.status] ?? status.label)}</span>
          {/* Customers get no receipt; the admin team keeps it here and sends it when one is requested. */}
          <Link href={`/orders/${id}/receipt`} target="_blank" className="secondary-button !min-h-9 !py-1.5 text-xs">{L("Makbuz", "Receipt")}</Link>
        </div>
      </div>

      <div className="dashboard-panel mt-6">
        <p className="eyebrow">{L("Müşteri", "Customer")}</p>
        <p className="mt-2 font-bold text-[color:var(--foreground)]">{customerName}</p>
        <p className="text-sm text-[color:var(--muted)]">{customerEmail}{!order.user ? L(" (misafir)", " (guest)") : ""}</p>
        {order.guestPhone ? <p className="text-sm text-[color:var(--muted)]">{order.guestPhone}</p> : null}
      </div>

      {shippingAddress ? (
        <div className="dashboard-panel mt-6">
          <p className="eyebrow">{L("Teslimat Adresi", "Delivery address")}</p>
          <address className="mt-2 not-italic leading-6 text-[color:var(--foreground)]">
            {formatShippingAddress(shippingAddress).map((line) => <span key={line} className="block">{line}</span>)}
          </address>
        </div>
      ) : null}

      <div className="dashboard-panel mt-6">
        <p className="eyebrow">{L("Ürünler", "Products")}</p>
        <ul className="mt-3 divide-y divide-[color:var(--border)]">
          {order.items.map((item) => (
            <li key={item.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
              <span className="font-semibold text-[color:var(--foreground)]">{item.titleSnapshot}{item.quantity > 1 ? ` × ${item.quantity}` : ""}</span>
              <span className="text-sm font-bold">{formatTRY(String(item.lineTotal))}</span>
            </li>
          ))}
        </ul>
        <div className="mt-4 space-y-1 border-t border-[color:var(--border)] pt-4 text-sm">
          <div className="flex justify-between"><span className="text-[color:var(--muted)]">{L("Ara Toplam", "Subtotal")}</span><span>{formatTRY(String(order.subtotal))}</span></div>
          {Number(order.discountTotal) > 0 ? (
            <div className="flex justify-between text-[color:var(--success)]">
              <span>{L("İndirim", "Discount")}{order.couponCode ? ` (${order.couponCode})` : ""}</span>
              <span>-{formatTRY(String(order.discountTotal))}</span>
            </div>
          ) : null}
          {Number(order.shippingTotal) > 0 ? (
            <div className="flex justify-between"><span className="text-[color:var(--muted)]">{L("Kargo", "Shipping")}</span><span>{formatTRY(String(order.shippingTotal))}</span></div>
          ) : null}
          <div className="flex justify-between text-base font-bold text-[color:var(--foreground)]"><span>{L("Toplam", "Total")}</span><span>{formatTRY(String(order.total))}</span></div>
        </div>
      </div>

      {order.payment ? (
        <div className="dashboard-panel mt-6">
          <p className="eyebrow">{L("Ödeme", "Payment")}</p>
          <p className="mt-2 text-sm">{L("Yöntem", "Method")}: <span className="font-semibold">{order.payment.provider}</span></p>
          <p className="text-sm">{L("Durum", "Status")}: <span className="font-semibold">{order.payment.status}</span></p>
          {order.payment.paidAt ? <p className="text-sm">{L("Ödeme tarihi", "Paid on")}: {new Intl.DateTimeFormat(intlLocale(locale), { dateStyle: "medium", timeStyle: "short" }).format(order.payment.paidAt)}</p> : null}
        </div>
      ) : null}

      <div className="mt-6 flex flex-wrap gap-3">
        {canMarkPaid ? (
          <form action={async () => { "use server"; await markOrderPaidAction(order.id); }}>
            <button type="submit" className="primary-button">{L("Ödemeyi Onayla", "Confirm payment")}</button>
          </form>
        ) : null}
        {canCancel ? (
          <form action={async () => { "use server"; await markOrderCancelledAction(order.id); }}>
            <button type="submit" className="ghost-button text-[color:var(--danger)]">{L("Siparişi İptal Et", "Cancel order")}</button>
          </form>
        ) : null}
        {canRefund ? (
          <form action={async () => { "use server"; await markOrderRefundedAction(order.id); }}>
            <button type="submit" className="ghost-button text-[color:var(--danger)]">{L("İade Edildi Olarak İşaretle", "Mark as refunded")}</button>
          </form>
        ) : null}
      </div>
      {canRefund ? (
        <p className="mt-2 text-xs text-[color:var(--muted)]">
          {L("Bu, parayı iade etmez — ödeme altyapısı henüz kurulmadı (bkz. .env.example). İadeyi banka üzerinden siz yapın, ardından burada işaretleyin; bu, siparişe bağlı kurs erişimini de kaldırır.", "This does not refund the money — the payment system is not set up yet (see .env.example). Make the refund through the bank yourself, then mark it here; this also removes the course access tied to the order.")}
        </p>
      ) : null}
    </div>
  );
}
