"use client";

import { useState } from "react";
import { t } from "@/lib/i18n";
import { useLocale } from "@/components/i18n/LocaleProvider";

export function InviteShare({ url, percent }: { url: string; percent: number }) {
  const locale = useLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const [copied, setCopied] = useState(false);
  const text = L(`Netfener'de İngilizce sınavlarına hazırlanıyorum. Bu bağlantıyla üye olursan ilk siparişinde %${percent} indirim kazanırsın: ${url}`, `I'm preparing for English exams on Netfener. Sign up with this link and get ${percent}% off your first order: ${url}`);
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <input readOnly value={url} className="auth-input min-w-0 flex-1 font-mono text-sm" aria-label={L("Davet bağlantın", "Your invite link")} onFocus={(e) => e.target.select()} />
        <button
          type="button"
          className="primary-button text-sm"
          onClick={() => {
            void navigator.clipboard?.writeText(url).then(() => {
              setCopied(true);
              setTimeout(() => setCopied(false), 2000);
            });
          }}
        >
          {copied ? L("Kopyalandı", "Copied") : L("Kopyala", "Copy")}
        </button>
      </div>
      <div className="flex flex-wrap gap-2">
        <a href={`https://wa.me/?text=${encodeURIComponent(text)}`} target="_blank" rel="noopener noreferrer" className="secondary-button text-sm">{L("WhatsApp'ta paylaş", "Share on WhatsApp")}</a>
        <a href={`https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`} target="_blank" rel="noopener noreferrer" className="secondary-button text-sm">{L("Telegram'da paylaş", "Share on Telegram")}</a>
        <a href={`mailto:?subject=${encodeURIComponent(L("Netfener daveti", "Netfener invitation"))}&body=${encodeURIComponent(text)}`} className="secondary-button text-sm">{L("E-posta ile gönder", "Send by email")}</a>
      </div>
    </div>
  );
}
