"use client";

import { useId, useRef, type CSSProperties } from "react";
import { useFormStatus } from "react-dom";
import { buyPlanAction } from "@/app/actions/plans";
import { formatTRY } from "@/lib/pricing";
import styles from "./PlanPurchaseButton.module.css";
import type { CampaignAttribution } from "@/lib/acquisition";

function ContinueButton() {
  const { pending } = useFormStatus();
  return <button type="submit" disabled={pending} className="primary-button w-full justify-center disabled:opacity-60">{pending ? "Ödemeye geçiliyor…" : "Ödemeye Devam Et"}</button>;
}

/** A plan choice is celebrated before the existing authenticated purchase action. */
export function PlanPurchaseButton({ productId, planName, price, promotion, excludesLiveClasses = false, campaign = null, label, className, disabled = false }: {
  productId: string;
  planName: string;
  price: number;
  promotion: boolean;
  excludesLiveClasses?: boolean;
  campaign?: CampaignAttribution | null;
  label: string;
  className: string;
  disabled?: boolean;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const action = buyPlanAction.bind(null, productId, campaign);

  if (!promotion) return <form action={action}><button type="submit" className={className} disabled={disabled}>{label}</button></form>;

  return <>
    <button type="button" className={className} disabled={disabled} onClick={() => dialog.current?.showModal()}>{label}</button>
    <dialog ref={dialog} aria-labelledby={titleId} className={styles.dialog}>
      <div className={styles.confetti} aria-hidden="true">
        {Array.from({ length: 36 }, (_, i) => <span key={i} style={{ "--x": `${(i * 29) % 100}%`, "--drift": `${((i * 37) % 180) - 90}px`, "--delay": `${(i % 9) * 0.06}s`, "--spin": `${360 + (i % 5) * 180}deg`, backgroundColor: ["#f59e0b", "#10b981", "#3b82f6", "#f43f5e", "#8b5cf6"][i % 5] } as CSSProperties} />)}
      </div>
      <div className="relative p-6 sm:p-8">
        <button type="button" aria-label="Plan seçimine dön" onClick={() => dialog.current?.close()} className="absolute right-4 top-3 rounded-lg px-2 py-1 text-2xl text-slate-500 hover:bg-slate-100">×</button>
        <p className="text-xs font-black tracking-widest text-emerald-700">EFSANE ARALIK · %90 İNDİRİM</p>
        <h2 id={titleId} className="mt-4 text-3xl font-black text-slate-900">Tebrikler! 🎉</h2>
        <p className="mt-3 text-lg font-bold">{planName} planını seçtin.</p>
        <p className="mt-2 text-sm leading-6 text-slate-600">Aralık indirimin otomatik uygulandı. Seçtiğin planın kampanyalı tutarı <strong className="text-emerald-700">{formatTRY(price)}</strong> (KDV dahil).</p>
        {excludesLiveClasses ? <p className="mt-3 rounded-xl bg-amber-50 p-3 text-sm font-bold text-amber-900">Kampanyalı Uzman planına canlı dersler dahil değildir.</p> : null}
        <p className="mt-3 text-sm leading-6 text-slate-600">Planın, ödemen onaylandıktan sonra aktif olur. Devam ederek siparişini ve ödeme seçeneklerini inceleyebilirsin.</p>
        <form action={action} className="mt-6"><ContinueButton /></form>
        <p className="mt-3 text-xs leading-5 text-slate-500">31 Aralık 2026, 23.59’a kadar (Türkiye saati). Kupon gerekmez.</p>
      </div>
    </dialog>
  </>;
}
