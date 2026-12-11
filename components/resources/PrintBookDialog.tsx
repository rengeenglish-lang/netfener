"use client";
import Link from "next/link";
import { useRef, useState } from "react";
import { AddToCartButton } from "@/components/cart/AddToCartButton";
import { FLAT_SHIPPING_TRY, formatTRY } from "@/lib/pricing";
import { t } from "@/lib/i18n";
import { useLocale } from "@/components/i18n/LocaleProvider";

export function PrintBookDialog({ title, signedIn, product, returnTo = "/dashboard/books" }: { title: string; signedIn: boolean; product?: { productId: string; price: string }; returnTo?: string }) {
  const locale = useLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const dialog = useRef<HTMLDialogElement>(null);
  const [paid, setPaid] = useState(false);
  return <>
    <button type="button" className="secondary-button" onClick={() => { setPaid(false); dialog.current?.showModal(); }}>{L("Basılı kitap iste", "Ask for a printed book")}</button>
    <dialog ref={dialog} aria-label={L(`${title}: basılı kitap`, `${title}: printed book`)} className="m-auto w-[calc(100%-32px)] max-w-lg rounded-2xl border border-[color:var(--border)] bg-[color:var(--surface)] p-6 text-[color:var(--foreground)] shadow-2xl backdrop:bg-black/50" onClick={event => { if (event.target === event.currentTarget) dialog.current?.close(); }}>
      <div className="flex items-start justify-between gap-4"><h2 className="text-xl font-semibold">{title} · {L("Basılı kitap", "Printed book")}</h2><button type="button" aria-label={L("Pencereyi kapat", "Close the window")} className="ghost-button" onClick={() => dialog.current?.close()}>✕</button></div>
      <p className="mt-4 text-sm leading-7">{L("Ücretsiz e-kitap kampanyası online okuma ve PDF içindir. Ücretsiz indirmelere basılı kitap dahil değildir.", "The free e-book campaign covers online reading and PDF. Printed books are not included in free downloads.")}</p>
      {!paid ? <button type="button" className="primary-button mt-5" onClick={() => setPaid(true)}>{L("Ücretli basılı kitap almak istiyorum", "I want to buy a printed book")}</button> : <div className="mt-5 space-y-4 rounded-xl border border-[color:var(--border)] bg-[color:var(--canvas)] p-4">
        <p className="text-sm leading-7"><strong>{L("Siparişe özel baskı:", "Printed to order:")}</strong> {L("Kitabın ödeme onayından sonra sipariş üzerine basılır ve 2 hafta içinde adresine teslim edilir.", "Your book is printed after payment approval and delivered to your address within 2 weeks.")}</p>
        {product ? <><p className="font-semibold">{product.price} <span className="text-sm font-normal">+ {formatTRY(FLAT_SHIPPING_TRY)} {L("kargo", "shipping")}</span></p>{signedIn ? <AddToCartButton productId={product.productId} /> : <Link className="primary-button" href={`/register?next=${encodeURIComponent(returnTo)}`}>{L("Sipariş için devam et", "Continue to order")}</Link>}</> : <p className="text-sm">{L("Bu kitabın basılı sürümü şu an satışa açık değil. Hazır olduğunda burada görebilirsin.", "The printed edition of this book is not on sale yet. You will see it here when it is ready.")}</p>}
      </div>}
    </dialog>
  </>;
}
