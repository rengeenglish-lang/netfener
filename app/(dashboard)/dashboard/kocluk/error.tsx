"use client";
import Link from "next/link";
import { t } from "@/lib/i18n";
import { useLocale } from "@/components/i18n/LocaleProvider";

export default function CoachingError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const locale = useLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  return (
    <section role="alert" className="dashboard-panel text-center">
      <h1 className="section-title">{L("Koçluk sayfası şu an yüklenemedi.", "Coaching couldn't load right now.")}</h1>
      <p className="mt-2 text-sm text-[color:var(--muted)]">{L("Bağlantını kontrol edip tekrar dene. Verilerin kaybolmadı.", "Check your connection and try again. Your data is safe.")}</p>
      <div className="mt-5 flex flex-wrap justify-center gap-3">
        <button type="button" onClick={() => reset()} className="primary-button">Tekrar dene</button>
        <Link href="/dashboard" className="ghost-button">{L("Çalışma alanım", "My study space")}</Link>
      </div>
    </section>
  );
}
