import { PageHero } from "@/components/ui/PageHero";
import Link from "next/link";
import type { Metadata } from "next";
import { getAuthContext } from "@/server/auth/context";
import { notFound, redirect } from "next/navigation";
import { db } from "@/server/db";
import { formatTRY } from "@/lib/pricing";
import { BankTransferDetails } from "@/components/checkout/BankTransferDetails";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return { title: t(locale, "Siparişin Alındı", "Order received") };
}

type Props = { searchParams: Promise<{ order?: string }> };

export default async function OrderReceivedPage({ searchParams }: Props) {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const { order: orderId } = await searchParams;
  const order = orderId
    ? await db.order.findUnique({
        where: { id: orderId },
        include: { items: true, payment: true },
      })
    : null;

  if (order?.userId) {
    const viewer = await getAuthContext();
    if (viewer?.id !== order.userId) notFound();
    if (order.commercialKind) redirect(`/checkout/membership/${order.id}`);
  }

  return (
    <main className="inner-page mx-auto w-full max-w-[700px] px-4 py-14 text-center sm:px-6 lg:px-8">
      <PageHero>
        <p className="eyebrow">{order?.status === "PAID" ? L("Ödemen alındı!", "Payment received!") : L("Talebin başarıyla gönderildi!", "Your request was sent!")}</p>
        <h1 className="page-title">{L("Siparişin Alındı", "Order received")}</h1>
        <p className="page-copy mx-auto">
          {order?.status === "PAID"
            ? L("Ödemen onaylandı, derslerin hesabında hazır.", "Your payment is approved and your lessons are ready in your account.")
            : order?.payment?.provider === "MANUAL"
              ? L("Ödemeyi aşağıdaki IBAN'a havale veya EFT ile yapabilirsin. Ödemen doğrulandığında erişimin açılır.", "You can pay by bank transfer or EFT to the IBAN below. Your access opens once your payment is verified.")
              : L("Ekibimiz ödeme adımlarını tamamlamak için sizinle en kısa sürede iletişime geçecek.", "Our team will contact you shortly to complete the payment.")}
        </p>
      </PageHero>
      {order && order.status !== "PAID" && order.payment?.provider === "MANUAL" ? (
        <div className="mt-8">
          <BankTransferDetails orderId={order.id} />
        </div>
      ) : null}
      {order ? (
        <div className="panel mt-8 text-left">
          <p className="text-sm font-bold text-slate-500">
            {L("Sipariş No:", "Order no.:")} {order.id}
          </p>
          <ul className="mt-4 space-y-2">
            {order.items.map((item) => (
              <li key={item.id} className="flex justify-between text-sm">
                <span>
                  {item.titleSnapshot} × {item.quantity}
                </span>
                <span className="font-bold">
                  {formatTRY(String(item.lineTotal))}
                </span>
              </li>
            ))}
          </ul>
          <div className="mt-4 space-y-1 border-t border-[color:var(--border)] pt-4">
            <div className="flex justify-between text-sm text-[color:var(--muted)]">
              <span>{L("Ara Toplam", "Subtotal")}</span>
              <span>{formatTRY(String(order.subtotal))}</span>
            </div>
            {Number(order.discountTotal) > 0 ? (
              <div className="flex justify-between text-sm font-semibold text-[color:var(--success)]">
                <span>
                  {L("İndirim", "Discount")}{order.couponCode ? ` (${order.couponCode})` : ""}
                </span>
                <span>-{formatTRY(String(order.discountTotal))}</span>
              </div>
            ) : null}
            {Number(order.shippingTotal) > 0 ? (
              <div className="flex justify-between text-sm text-[color:var(--muted)]">
                <span>{L("Kargo", "Shipping")}</span>
                <span>{formatTRY(String(order.shippingTotal))}</span>
              </div>
            ) : null}
            <div className="flex justify-between pt-1 font-black text-[color:var(--brand)]">
              <span>{L("Toplam (KDV Dahil)", "Total (VAT included)")}</span>
              <span>{formatTRY(String(order.total))}</span>
            </div>
          </div>
        </div>
      ) : null}
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/" className="primary-button inline-flex">
          {L("Ana Sayfaya Dön", "Back to home")}
        </Link>
        {order?.userId ? (
          <Link href="/dashboard/orders" className="secondary-button inline-flex">
            {L("Siparişlerim", "My orders")}
          </Link>
        ) : null}
      </div>
    </main>
  );
}
