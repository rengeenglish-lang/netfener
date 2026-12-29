import { isAdmin } from "@/lib/roles";
import { notFound, redirect } from "next/navigation";
import type { Metadata } from "next";
import { db } from "@/server/db";
import { getAuthContext } from "@/server/auth/context";
import { formatTRY } from "@/lib/pricing";
import { kdvIncludedIn, KDV_RATE_PERCENT } from "@/lib/tax";
import { PrintButton } from "@/components/orders/PrintButton";
import { Logo } from "@/components/brand/Logo";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return { title: t(locale, "Sipariş Makbuzu", "Order receipt") };
}

type Props = { params: Promise<{ id: string }> };

export default async function OrderReceiptPage({ params }: Props) {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const { id } = await params;
  const order = await db.order.findUnique({
    where: { id },
    include: { items: true, user: true, payment: true },
  });
  if (!order) notFound();

  // Receipts are kept for the admin team (sent on request); customers see their purchase history instead.
  const viewer = await getAuthContext();
  const isStaff = isAdmin(viewer?.role);
  if (!isStaff) redirect(viewer ? "/dashboard/orders" : "/sign-in");

  const kdvTotal = kdvIncludedIn(String(order.total));
  const formatter = new Intl.DateTimeFormat("tr-TR", {
    dateStyle: "long",
    timeStyle: "short",
  });

  return (
    <main className="inner-page mx-auto w-full max-w-[700px] px-4 py-14 sm:px-6 lg:px-8 print:py-6">
      <div className="mb-6 flex items-center justify-between print:hidden">
        <div>
          <p className="eyebrow">{L("Sipariş Makbuzu", "Order receipt")}</p>
          <h1 className="page-title">Makbuz</h1>
        </div>
        <PrintButton />
      </div>

      <div className="panel print:border-0 print:p-0 print:shadow-none">
        <div className="flex items-center justify-between border-b border-[color:var(--border)] pb-5">
          <div>
            <Logo size={36} />
            <p className="text-xs text-[color:var(--muted)]">
              {L("IELTS · TOEFL · PTE · YDS · YÖKDİL Online Dersler", "IELTS · TOEFL · PTE · YDS · YÖKDİL Online Courses")}
            </p>
          </div>
          <div className="text-right text-xs text-[color:var(--muted)]">
            <p>{L("Sipariş No:", "Order no.:")} {order.id}</p>
            <p>{formatter.format(order.createdAt)}</p>
          </div>
        </div>

        <div className="mt-5 text-sm text-[color:var(--muted)]">
          <p className="font-bold text-[color:var(--foreground)]">
            Fatura Bilgileri
          </p>
          <p>{order.user?.name ?? order.guestName}</p>
          <p>{order.user?.email ?? order.guestEmail}</p>
        </div>

        <div
          className="overflow-x-auto"
          tabIndex={0}
          role="region"
          aria-label={L("Tabloyu yatay kaydırın", "Scroll the table sideways")}
        >
          <table className="dashboard-table mt-6">
            <thead>
              <tr>
                <th>{L("Ürün", "Item")}</th>
                <th>{L("Adet", "Qty")}</th>
                <th>{L("Tutar", "Amount")}</th>
              </tr>
            </thead>
            <tbody>
              {order.items.map((item) => (
                <tr key={item.id}>
                  <td>{item.titleSnapshot}</td>
                  <td>{item.quantity}</td>
                  <td>{formatTRY(String(item.lineTotal))}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-4 space-y-1 border-t border-[color:var(--border)] pt-4 text-sm">
          <div className="flex justify-between text-[color:var(--muted)]">
            <span>{L("Ara Toplam", "Subtotal")}</span>
            <span>{formatTRY(String(order.subtotal))}</span>
          </div>
          {Number(order.discountTotal) > 0 ? (
            <div className="flex justify-between font-semibold text-[color:var(--success)]">
              <span>
                {L("İndirim", "Discount")}{order.couponCode ? ` (${order.couponCode})` : ""}
              </span>
              <span>-{formatTRY(String(order.discountTotal))}</span>
            </div>
          ) : null}
          {Number(order.shippingTotal) > 0 ? (
            <div className="flex justify-between text-[color:var(--muted)]">
              <span>{L("Kargo", "Shipping")}</span>
              <span>{formatTRY(String(order.shippingTotal))}</span>
            </div>
          ) : null}
          <div className="flex justify-between text-[color:var(--muted)]">
            <span>{L(`KDV (%${KDV_RATE_PERCENT}, fiyata dahildir)`, `VAT (${KDV_RATE_PERCENT}%, included in the price)`)}</span>
            <span>{formatTRY(kdvTotal)}</span>
          </div>
          <div className="flex justify-between border-t border-[color:var(--border)] pt-2 text-base font-extrabold text-[color:var(--foreground)]">
            <span>{L("Genel Toplam (KDV Dahil)", "Grand total (VAT included)")}</span>
            <span>{formatTRY(String(order.total))}</span>
          </div>
        </div>

        <p className="mt-6 text-center text-xs text-[color:var(--muted)]">
          {L("Bu sayfa sipariş özetidir; faturanız ödeme onaylandığında Siparişlerim sayfasından indirilebilir. Ödeme durumu:", "This page is an order summary; your invoice can be downloaded from My Orders once payment is approved. Payment status:")}{" "}{order.payment?.status === "SUCCEEDED" ? L("Ödendi", "Paid") : L("Beklemede", "Pending")}.
        </p>
      </div>
    </main>
  );
}
