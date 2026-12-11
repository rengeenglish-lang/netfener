"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { EBOOK_REVIEW_UNLOCK_MESSAGE, EBOOK_REVIEW_UNLOCK_MESSAGE_EN } from "@/lib/ebook-review-reward";
import { t } from "@/lib/i18n";
import { useLocale } from "@/components/i18n/LocaleProvider";

export function EbookDownloadButton({ slug, filename, reviewRequired = false, disabled = false }: { slug: string; filename: string; reviewRequired?: boolean; disabled?: boolean }) {
  const locale = useLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const [message, setMessage] = useState("");
  const [gate, setGate] = useState(reviewRequired);
  const [pending, setPending] = useState(false);
  const router = useRouter();
  async function download() {
    setPending(true); setMessage("");
    try {
      const response = await fetch(`/api/ebooks/${slug}`, { method: "POST" });
      const result = await response.json();
      if (!response.ok) {
        if (result.code === "REVIEW_REQUIRED") setGate(true);
        setMessage(result.error ?? L("İndirme başlatılamadı.", "The download could not start.")); return;
      }
      const link = document.createElement("a");
      link.href = `/api/ebooks/${slug}`; link.download = filename;
      document.body.appendChild(link); link.click(); link.remove();
      setMessage(L("PDF indirmen başladı. Kitabını tekrar indirmek için bu düğmeyi kullanabilirsin.", "Your PDF download has started. Use this button to download your book again."));
      router.refresh();
    } catch { setMessage(L("Bağlantı kurulamadı. Lütfen tekrar dene.", "Could not connect. Please try again.")); }
    finally { setPending(false); }
  }
  return <div className="space-y-3">
    {gate ? <div className="rounded-xl border border-[color:var(--border)] bg-[color:var(--canvas)] p-4 text-sm leading-6">
      <p>{L(EBOOK_REVIEW_UNLOCK_MESSAGE, EBOOK_REVIEW_UNLOCK_MESSAGE_EN)}</p>
      <Link className="primary-button mt-3" href={`/dashboard/reviews?book=${slug}#netfener-yorumu`}>{L("Yorumumu paylaş ve tüm kitapları aç", "Share my review and unlock all books")}</Link>
    </div> : <button type="button" onClick={download} disabled={disabled || pending} className="secondary-button">{pending ? L("PDF hazırlanıyor…", "Preparing the PDF…") : L("PDF indir", "Download PDF")}</button>}
    {message ? <p role="status" className="text-sm text-[color:var(--muted)]">{message}</p> : null}
  </div>;
}
