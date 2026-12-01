import Link from "next/link";
import { isDecemberPromotion } from "@/lib/december-promotion";

export function DecemberPromotionBanner({ className = "", showLink = true }: { className?: string; showLink?: boolean }) {
  if (!isDecemberPromotion()) return null;
  return <section aria-label="Efsane Aralık kampanyası" className={`rounded-2xl border border-amber-200 bg-gradient-to-br from-amber-50 via-white to-emerald-50 p-5 sm:p-7 ${className}`}>
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div className="max-w-3xl">
        <p className="text-xs font-black tracking-[.16em] text-amber-800">EFSANE ARALIK</p>
        <p className="mt-2 text-2xl font-black text-slate-900 sm:text-3xl">Canlı dersler hariç tüm satın alımlarda %90 indirim</p>
        <p className="mt-2 text-sm leading-6 text-slate-700">Aralık boyunca liste fiyatları üzerinden indirim otomatik uygulanır. Kupon gerekmez.</p>
        <p className="mt-2 text-xs leading-5 text-slate-600">1–31 Aralık 2026 (Türkiye saati, 31 Aralık 23.59’a kadar). Canlı dersler ve kargo hariç. Kampanyalı Uzman planına canlı dersler dahil değildir. Diğer kuponlarla birleştirilemez.</p>
      </div>
      {showLink ? <Link href="/planlar" className="primary-button">İndirimli planları seç</Link> : null}
    </div>
  </section>;
}
