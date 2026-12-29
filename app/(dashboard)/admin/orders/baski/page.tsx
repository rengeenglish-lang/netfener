import Link from "next/link";
import type { Metadata } from "next";
import { listPrintOrders } from "@/server/services/orders.service";
import { isShippedProduct, formatShippingAddress, parseShippingAddress } from "@/lib/shipping";
import { intlLocale, t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return { title: t(locale, "Baskı Siparişleri", "Print Orders") };
}

/** The queue the print partner works from: paid orders with a book to print and post. */
export default async function AdminPrintOrdersPage() {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const orders = await listPrintOrders();

  return (
    <div>
      <p className="eyebrow">
        <Link href="/admin/orders" className="hover:underline">{L("Siparişler", "Orders")}</Link> › {L("Baskı", "Print")}
      </p>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="page-title">{L("Baskı Siparişleri", "Print Orders")}</h1>
        <a className="ghost-button" href="/api/admin/baski-siparisleri" download>{L("CSV indir", "Download CSV")}</a>
      </div>
      <p className="mt-3 text-sm text-[color:var(--muted)]">
        {L("Ödemesi tamamlanmış, basılıp kargolanacak siparişler — en eskisi en üstte. Listeyi CSV olarak indirip baskı/kargo iş ortağına iletebilirsin.", "Paid orders to print and post — oldest first. Download the list as CSV and send it to the print and shipping partner.")}
      </p>

      <div className="dashboard-panel mt-6 overflow-x-auto">
        <table className="dashboard-table">
          <thead>
            <tr><th>{L("Sipariş", "Order")}</th><th>{L("Tarih", "Date")}</th><th>{L("Basılacak kitaplar", "Books to print")}</th><th>{L("Teslimat adresi", "Delivery address")}</th></tr>
          </thead>
          <tbody>
            {orders.map((order) => {
              const address = parseShippingAddress(order.shippingAddress);
              const printed = order.items.filter((item) => isShippedProduct(item.product));
              return (
                <tr key={order.id}>
                  <td className="font-mono text-xs text-[color:var(--muted)]">
                    <Link href={`/admin/orders/${order.id}`} className="hover:underline">{order.id.slice(0, 10)}…</Link>
                  </td>
                  <td className="whitespace-nowrap text-sm">{order.createdAt.toLocaleDateString(intlLocale(locale))}</td>
                  <td className="text-sm">
                    <ul>
                      {printed.map((item) => (
                        <li key={item.id}>{item.titleSnapshot}{item.quantity > 1 ? ` × ${item.quantity}` : ""}</li>
                      ))}
                    </ul>
                  </td>
                  <td className="text-sm">
                    {address ? (
                      <address className="not-italic leading-6">
                        {formatShippingAddress(address).map((line) => <span key={line} className="block">{line}</span>)}
                      </address>
                    ) : (
                      <span className="font-semibold text-[color:var(--danger)]">{L("Adres yok — müşteriyle iletişime geç", "No address — contact the customer")}</span>
                    )}
                  </td>
                </tr>
              );
            })}
            {orders.length === 0 ? (
              <tr><td colSpan={4} className="py-8 text-center text-[color:var(--muted)]">{L("Basılacak sipariş yok.", "No orders to print.")}</td></tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
