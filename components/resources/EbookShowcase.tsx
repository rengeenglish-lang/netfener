"use client";

import Image from "next/image";
import type { CSSProperties, ReactNode } from "react";
import { useId, useRef, useState } from "react";
import type { NetfenerEbook } from "@/lib/netfener-ebooks";
import { displayFont } from "@/lib/display-font";
import styles from "./EbookShowcase.module.css";
import { t } from "@/lib/i18n";
import { useLocale } from "@/components/i18n/LocaleProvider";

/**
 * A book in 3D that turns on hover and opens a 10-page preview. "panel" (default) shows it on a light
 * stage; "card" puts it on a coloured stage, standing out of the top, with a faded word behind it,
 * to match the exam cards elsewhere on the site.
 */
export function EbookShowcase({ book, variant = "panel", from, to, ghost, badge, exam, children }: {
  book: NetfenerEbook;
  /** "reel": a 9:16 card in the book's colour; the word runs down the side, `children` is the caption. */
  variant?: "panel" | "card" | "reel";
  from?: string;
  to?: string;
  ghost?: string;
  badge?: string;
  /** "reel": the exams the book is for, shown as a chip over the cover. */
  exam?: string;
  children?: ReactNode;
}) {
  const locale = useLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState(false);
  function preview() {
    setPage(1);
    setOpen(true);
    dialog.current?.showModal();
  }
  const card = variant === "card";
  const reel = variant === "reel";
  return <div className={reel ? styles.reelShowcase : card ? styles.cardShowcase : styles.showcase} style={card || reel ? { "--from": from, "--to": to } as CSSProperties : undefined}>
    {card ? <span className={styles.ghost} aria-hidden="true"><span className={displayFont.className}>{ghost}</span></span> : null}
    {reel ? <span className={`${styles.reelGhost} ${displayFont.className}`} aria-hidden="true">{ghost}</span> : null}
    {reel && badge ? <span className={styles.reelBadge}>{badge}</span> : null}
    {reel && exam ? <span className={styles.reelExam}>{exam}</span> : null}
    <button type="button" className={styles.stage} onClick={preview} aria-label={book.title + L(": 10 sayfalık önizlemeyi aç", ": open the 10-page preview")}>
      <span className={styles.book}>
        <span className={styles.front}><Image src={book.cover} alt={book.title + L(" kitap kapağı", " book cover")} fill sizes="240px" /></span>
        <span className={styles.back} aria-hidden="true"><strong>NETFENER</strong><span>{book.title}</span><small>{book.subtitle}</small><span className={styles.backRule} /><small>netfener.com</small></span>
        <span className={styles.spine} aria-hidden="true">{book.title} · NETFENER</span>
        <span className={styles.pages} aria-hidden="true" />
        <span className={styles.top} aria-hidden="true" />
        <span className={styles.bottom} aria-hidden="true" />
      </span>
    </button>
    {reel ? (
      <div className={styles.reelCaption}>
        {children}
        <button type="button" className={styles.reelButton} onClick={preview}>{L("▶ 10 sayfalık önizleme", "▶ 10-page preview")}</button>
      </div>
    ) : card ? (
      <button type="button" className={styles.glassButton} onClick={preview}>{L("10 sayfalık önizleme", "10-page preview")}</button>
    ) : (
      <>
        <p className={styles.hint}>{L("360° keşfet · Önizlemek için dokun", "Explore in 360° · Tap to preview")}</p>
        <button type="button" className="secondary-button" onClick={preview}>{L("10 sayfalık önizlemeyi incele", "See the 10-page preview")}</button>
      </>
    )}
    <dialog ref={dialog} className={styles.dialog} aria-labelledby={titleId}
      onClose={() => setOpen(false)}
      onClick={(event) => { if (event.target === event.currentTarget) dialog.current?.close(); }}
      onKeyDown={(event) => {
        if (event.key === "ArrowRight") { event.preventDefault(); setPage(p => Math.min(10, p + 1)); }
        if (event.key === "ArrowLeft") { event.preventDefault(); setPage(p => Math.max(1, p - 1)); }
      }}>
      <div className={styles.modal}>
        <header className={styles.header}>
          <div><p className="eyebrow">{L("Ücretsiz önizleme", "Free preview")}</p><h2 id={titleId}>{book.title}</h2></div>
          <button type="button" className="ghost-button" onClick={() => dialog.current?.close()} aria-label={L("Önizlemeyi kapat", "Close the preview")}>{L("Kapat ✕", "Close ✕")}</button>
        </header>
        <div className={styles.reader}>
          {open ? <Image unoptimized key={page} src={`/ebooks/previews/${book.slug}-${page}.jpg?cover=${encodeURIComponent(book.cover)}`} alt={L(`${book.title}, önizleme sayfası ${page}`, `${book.title}, preview page ${page}`)} width={827} height={1170} sizes="(max-width: 760px) 92vw, 700px" className={styles.previewPage} /> : null}
        </div>
        <footer className={styles.navigation}>
          <button type="button" className="secondary-button" disabled={page === 1} onClick={() => setPage(p => p - 1)}>{L("← Önceki", "← Previous")}</button>
          <span aria-live="polite">{L(`Sayfa ${page} / 10`, `Page ${page} / 10`)}</span>
          <button type="button" className="secondary-button" disabled={page === 10} onClick={() => setPage(p => p + 1)}>{L("Sonraki →", "Next →")}</button>
        </footer>
      </div>
    </dialog>
  </div>;
}
