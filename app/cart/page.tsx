import { PageHero } from "@/components/ui/PageHero";
import Link from "next/link";
import type { Metadata } from "next";
import { cookies } from "next/headers";
import { AlertTriangle, Heart, Info, ShoppingCart, Trash2, XCircle } from "lucide-react";
import { getAuthContext } from "@/server/auth/context";
import { db } from "@/server/db";
import { findCart, refreshCartPrices } from "@/server/services/cart.service";
import { inspectCart, type CartIssue, type CartItemDetails } from "@/server/services/cart-checks.service";
import { validateCouponForOrder } from "@/server/services/coupons.service";
import { formatTRY } from "@/lib/pricing";
import { shippingTotalFor } from "@/lib/shipping";
import { CART_COUPON_COOKIE } from "@/lib/cart";
import { clearCartAction, moveToFavoritesAction, removeCartItemAction, restoreCartItemAction } from "@/app/actions/cart";
import { CartCouponForm } from "@/components/cart/CartCouponForm";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return { title: t(locale, "Sepetim", "My cart") };
}

const ISSUE_STYLE = {
  error: { box: "bg-rose-50 text-rose-900", Icon: XCircle },
  warning: { box: "bg-amber-50 text-amber-900", Icon: AlertTriangle },
  info: { box: "bg-[color:var(--brand-soft)] text-[color:var(--brand)]", Icon: Info },
} as const;

function IssueNote({ issue }: { issue: CartIssue }) {
  const { box, Icon } = ISSUE_STYLE[issue.level];
  return (
    <p role={issue.level === "error" ? "alert" : "status"} className={`flex flex-wrap items-start gap-2 rounded-xl p-3 text-sm ${box}`}>
      <Icon size={17} className="mt-0.5 shrink-0" aria-hidden="true" />
      <span className="min-w-0 flex-1">{issue.message}</span>
      {issue.action ? <Link href={issue.action.href} className="font-bold underline">{issue.action.label}</Link> : null}
    </p>
  );
}

type Props = { searchParams: Promise<{ kaldirildi?: string; saat?: string; favori?: string }> };

export default async function CartPage({ searchParams }: Props) {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const { kaldirildi, saat, favori } = await searchParams;
  const user = await getAuthContext();
  const cart = await findCart(user?.id);
  const priceChanges = cart ? await refreshCartPrices(cart) : [];
  const items = cart?.items ?? [];
  const { issues, details, blocking } = cart ? await inspectCart(cart, user) : { issues: [] as CartIssue[], details: new Map<string, CartItemDetails>(), blocking: false };

  const listTotal = items.reduce((sum, i) => sum + Math.max(Number(i.product.basePrice), Number(i.product.salePrice)) * i.quantity, 0);
  const subtotal = items.reduce((sum, i) => sum + Number(i.unitPriceSnapshot) * i.quantity, 0);
  const productSavings = listTotal - subtotal;

  const couponCode = (await cookies()).get(CART_COUPON_COOKIE)?.value ?? null;
  const couponLines = items.map((i) => ({ category: i.product.category, unitPrice: Number(i.unitPriceSnapshot), quantity: i.quantity }));
  const coupon = couponCode && items.length ? await validateCouponForOrder(couponCode, subtotal, user?.id, couponLines) : null;
  const couponDiscount = coupon?.ok ? coupon.discount : 0;
  // A printed book in the basket adds one flat shipping fee, shown here rather than sprung at the end.
  const shippingTotal = shippingTotalFor(items.map((item) => item.product));
  const total = Math.max(0, subtotal - couponDiscount) + shippingTotal;

  const removedProduct = kaldirildi ? await db.product.findUnique({ where: { id: kaldirildi }, select: { id: true, title: true } }) : null;
  const removedStillGone = removedProduct && !items.some((i) => i.productId === removedProduct.id);
  const generalIssues = issues.filter((i) => !i.itemId);

  return (
    <main className="inner-page mx-auto w-full max-w-[1100px] px-4 py-14 sm:px-6 lg:px-8">
      <PageHero>
        <p className="eyebrow">{L("Sepetim", "My cart")}</p>
        <h1 className="page-title">{L("Sepetin", "Your cart")}</h1>
      </PageHero>

      <div className="mt-6 space-y-3">
        {removedStillGone ? (
          <div role="status" className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-slate-100 p-4 text-sm">
            <span>{L(`“${removedProduct.title}” sepetten kaldırıldı.`, `“${removedProduct.title}” was removed from your cart.`)}</span>
            <form action={restoreCartItemAction.bind(null, removedProduct.id, saat ?? null)}>
              <button type="submit" className="font-bold text-[color:var(--accent-strong)] underline">Geri al</button>
            </form>
          </div>
        ) : null}
        {favori ? (
          <p role="status" className="flex items-center gap-2 rounded-xl bg-rose-50 p-4 text-sm text-rose-900">
            <Heart size={16} className="fill-rose-500 text-rose-500" aria-hidden="true" />
            {L(`“${favori}” favorilerine taşındı.`, `“${favori}” was moved to your favourites.`)} <Link href="/dashboard/favoriler" className="font-bold underline">{L("Favorilerim", "My favourites")}</Link>
          </p>
        ) : null}
        {priceChanges.map((c) => (
          <p key={c.title} role="status" className="flex items-start gap-2 rounded-xl bg-amber-50 p-4 text-sm text-amber-900">
            <AlertTriangle size={17} className="mt-0.5 shrink-0" aria-hidden="true" />
            {L(`“${c.title}” fiyatı sepete eklediğinden bu yana ${formatTRY(c.oldPrice)} → ${formatTRY(c.newPrice)} olarak güncellendi. Sepetin güncel fiyatla hesaplandı.`, `The price of “${c.title}” changed from ${formatTRY(c.oldPrice)} to ${formatTRY(c.newPrice)} since you added it. Your cart uses the current price.`)}
          </p>
        ))}
        {generalIssues.map((issue, i) => <IssueNote key={i} issue={issue} />)}
      </div>

      {items.length === 0 ? (
        <div className="panel mt-8 text-center">
          <ShoppingCart size={32} className="mx-auto text-[color:var(--accent)]" aria-hidden="true" />
          <p className="mt-3 text-slate-500">{L("Sepetin şu an boş.", "Your cart is empty.")}</p>
          <div className="mt-4 flex flex-wrap justify-center gap-3">
            <Link href="/planlar" className="primary-button">{L("Planları incele", "See the plans")}</Link>
            <Link href="/kaynaklar/e-kitaplar" className="secondary-button">{L("Kaynaklara göz at", "Browse resources")}</Link>
            {user ? <Link href="/dashboard/favoriler" className="ghost-button">{L("Favorilerim", "My favourites")}</Link> : null}
          </div>
        </div>
      ) : (
        <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
          <div className="space-y-4">
            {items.map((item) => {
              const d = details.get(item.id);
              const itemIssues = issues.filter((i) => i.itemId === item.id);
              const base = Number(item.product.basePrice);
              const unit = Number(item.unitPriceSnapshot);
              return (
                <article key={item.id} className="panel space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="min-w-0">
                      <span className="rounded-full bg-[color:var(--brand-soft)] px-3 py-1 text-[11px] font-black tracking-wide text-[color:var(--brand)]">
                        {d?.typeLabel.toLocaleUpperCase("tr-TR")}
                      </span>
                      <Link href={d?.href ?? "#"} className="mt-2 block font-black text-[color:var(--foreground)] hover:underline">
                        {item.product.title}
                      </Link>
                      {d?.notes.length ? (
                        <ul className="mt-1 space-y-0.5 text-sm text-slate-500">
                          {d.notes.map((note) => <li key={note}>{note}</li>)}
                        </ul>
                      ) : null}
                    </div>
                    <div className="text-right">
                      {base > unit ? <del className="block text-xs text-slate-400">{formatTRY(base * item.quantity)}</del> : null}
                      <p className="text-lg font-black text-[color:var(--brand)]">{formatTRY(unit * item.quantity)}</p>
                      {item.quantity > 1 ? <p className="text-xs text-slate-500">{item.quantity} adet × {formatTRY(unit)}</p> : null}
                    </div>
                  </div>
                  {itemIssues.map((issue, i) => <IssueNote key={i} issue={issue} />)}
                  <div className="flex flex-wrap gap-2 border-t border-[color:var(--border)] pt-3">
                    <form action={moveToFavoritesAction.bind(null, item.id)}>
                      <button type="submit" className="ghost-button gap-1.5 text-xs">
                        <Heart size={15} aria-hidden="true" /> {L("Favorilere taşı", "Move to favourites")}
                      </button>
                    </form>
                    <form action={removeCartItemAction.bind(null, item.id)}>
                      <button type="submit" className="ghost-button gap-1.5 text-xs text-[color:var(--danger)]">
                        <Trash2 size={15} aria-hidden="true" /> {L("Kaldır", "Remove")}
                      </button>
                    </form>
                  </div>
                </article>
              );
            })}
            <details className="text-sm">
              <summary className="cursor-pointer font-bold text-slate-500">{L("Sepeti boşalt", "Empty the cart")}</summary>
              <form action={clearCartAction} className="mt-3 flex flex-wrap items-center gap-3 rounded-xl bg-rose-50 p-3">
                <span>{L(`Sepetindeki ${items.length} ürünün tamamı kaldırılacak. Emin misin?`, `All ${items.length} items in your cart will be removed. Are you sure?`)}</span>
                <button type="submit" className="destructive-button !min-h-9 !py-1.5 text-xs">{L("Evet, sepeti boşalt", "Yes, empty the cart")}</button>
              </form>
            </details>
          </div>

          <aside className="panel h-fit space-y-4 lg:sticky lg:top-24">
            <h2 className="text-lg font-black">{L("Sipariş özeti", "Order summary")}</h2>
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between"><dt className="text-slate-500">{L("Liste fiyatı", "List price")}</dt><dd>{formatTRY(listTotal)}</dd></div>
              {productSavings > 0 ? (
                <div className="flex justify-between font-semibold text-emerald-700">
                  <dt>{L(`İndirim (%${Math.round((productSavings / listTotal) * 100)})`, `Discount (${Math.round((productSavings / listTotal) * 100)}%)`)}</dt><dd>-{formatTRY(productSavings)}</dd>
                </div>
              ) : null}
              {couponDiscount > 0 && coupon?.ok ? (
                <div className="flex justify-between font-semibold text-emerald-700"><dt>Kupon ({coupon.coupon.code})</dt><dd>-{formatTRY(couponDiscount)}</dd></div>
              ) : null}
              {shippingTotal > 0 ? (
                <div className="flex justify-between"><dt className="text-slate-500">{L("Kargo (basılı kitap)", "Shipping (printed book)")}</dt><dd>{formatTRY(shippingTotal)}</dd></div>
              ) : null}
              <div className="flex justify-between border-t border-[color:var(--border)] pt-2 text-base font-black text-[color:var(--brand)]">
                <dt>Toplam</dt><dd>{formatTRY(total)}</dd>
              </div>
              <p className="text-xs text-slate-500">KDV dahil</p>
              {productSavings + couponDiscount > 0 ? (
                <p className="rounded-xl bg-emerald-50 p-3 text-sm font-bold text-emerald-800">{L(`Bu siparişte ${formatTRY(productSavings + couponDiscount)} tasarruf ediyorsun.`, `You save ${formatTRY(productSavings + couponDiscount)} on this order.`)}</p>
              ) : null}
            </dl>
            <CartCouponForm appliedCode={coupon?.ok ? coupon.coupon.code : null} />
            {coupon && !coupon.ok ? <p className="text-sm font-semibold text-[color:var(--danger)]">{L(`“${couponCode}” kuponu uygulanamadı: ${coupon.message}`, `The “${couponCode}” coupon could not be applied: ${coupon.message}`)}</p> : null}
            {blocking ? (
              <>
                <button type="button" disabled className="primary-button w-full justify-center">{L("Ödemeye Geç", "Go to checkout")}</button>
                <p className="text-xs text-rose-700">{L("Devam etmek için yukarıdaki kırmızı uyarıları çöz.", "Resolve the red warnings above to continue.")}</p>
              </>
            ) : (
              <Link href="/checkout" className="primary-button w-full justify-center">{L("Ödemeye Geç", "Go to checkout")}</Link>
            )}
            <p className="text-xs text-slate-500">
              {locale === "en" ? <>You can ask for a refund within 14 days on the Pro, Premium and Gold plans. All content in a plan is covered only by the plan’s refund terms. Lessons bought separately can be refunded within 7 days. Live group lessons bought separately have a 7-day trial from the first scheduled lesson with a full refund; after that only case-by-case refunds apply; resources and books bought separately have no optional refund. Refunds that meet the terms are made within 7 calendar days of the request at the latest. Your legal rights are reserved. <Link href="/legal/iade-politikasi" className="underline">Refund Policy</Link></> : <>Pro, Premium ve Gold planlarında 14 gün içinde iade talep edebilirsin. Plan kapsamındaki tüm içerikler yalnızca planın iade koşullarına tabidir. Ayrı satın alınan konu anlatımlarında 7 gün içinde başvuru yapılabilir. Ayrı satın alınan canlı grup derslerinde ilk planlanan dersten itibaren 7 günlük deneme süresinde tam iade; sonrasında yalnızca duruma özel iade uygulanır; ayrı satın alınan kaynaklar ve kitaplarda isteğe bağlı iade yoktur. Koşulları karşılayan iadeler başvurudan itibaren en geç 7 takvim günü içinde yapılır. Yasal hakların saklıdır. <Link href="/legal/iade-politikasi" className="underline">İade Politikası</Link></>}
            </p>
          </aside>
        </div>
      )}
    </main>
  );
}
