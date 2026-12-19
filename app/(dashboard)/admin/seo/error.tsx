"use client";
import { t } from "@/lib/i18n";
import { useLocale } from "@/components/i18n/LocaleProvider";
export default function ErrorPage({ reset }: { reset: () => void }) {
  const locale = useLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  return (
    <div role="alert" className="dashboard-panel space-y-4 p-6">
      <h2 className="text-lg font-bold">{L("SEO verileri yüklenemedi", "The SEO data could not be loaded")}</h2>
      <p>{L("Geçici bağlantı sorunu olabilir. Kaydedilmiş içerikler korunur.", "It may be a temporary connection problem. Saved content is kept.")}</p>
      <button className="primary-button" onClick={reset}>
        {L("Tekrar dene", "Try again")}
      </button>
    </div>
  );
}
