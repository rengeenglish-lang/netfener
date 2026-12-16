"use client";

import { useEffect, useRef, useState, type MouseEvent, type PointerEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";
import styles from "./daily-practice.module.css";

/**
 * Wraps a box (chart, slide, picture, table). Clicking inside it opens the same content on its own,
 * enlarged, in a full-screen view. Buttons and links inside keep working; a drag or swipe doesn't open it.
 * `zoomed` lets the caller show richer content in the full-screen view (for example slide controls).
 */
export default function ZoomBox({ children, zoomed, label, locale, className }: {
  children: ReactNode; zoomed?: ReactNode; label: string; locale: string; className?: string;
}) {
  const [open, setOpen] = useState(false);
  const start = useRef<{ x: number; y: number } | null>(null);
  const tr = locale === "tr";

  const onPointerDown = (event: PointerEvent) => { start.current = { x: event.clientX, y: event.clientY }; };
  const onClick = (event: MouseEvent) => {
    const target = event.target as HTMLElement;
    if (target.closest("button, a, input, select, textarea, [role=tab]")) return;
    const from = start.current;
    if (from && Math.hypot(event.clientX - from.x, event.clientY - from.y) > 8) return;
    setOpen(true);
  };

  return <>
    <div className={`${styles.zoomable} ${className ?? ""}`} onPointerDown={onPointerDown} onClick={onClick}
      title={tr ? "Büyütmek için tıkla" : "Click to view full screen"}>
      {children}
      <span className={styles.zoomHint} aria-hidden="true">⤢</span>
      <button type="button" className={styles.zoomOpen} onClick={() => setOpen(true)}>
        {tr ? `${label} – tam ekran aç` : `Open ${label} full screen`}
      </button>
    </div>
    {open && <ZoomDialog label={label} tr={tr} onClose={() => setOpen(false)}>{zoomed ?? children}</ZoomDialog>}
  </>;
}

export function ZoomDialog({ children, label, tr, onClose }: { children: ReactNode; label: string; tr: boolean; onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null);
  // Keep the latest onClose without re-running the open/close setup (which would steal focus on every render).
  const onCloseRef = useRef(onClose);
  useEffect(() => { onCloseRef.current = onClose; }, [onClose]);
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") onCloseRef.current(); };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
      previous?.focus();
    };
  }, []);

  return createPortal(
    <div className={styles.zoomBackdrop} onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <div className={styles.zoomDialog} role="dialog" aria-modal="true" aria-label={label}>
        <button ref={closeRef} type="button" className={styles.zoomClose} onClick={onClose} aria-label={tr ? "Kapat" : "Close"}>✕</button>
        <div className={styles.zoomBody}>{children}</div>
        <p className={styles.zoomFooter}>{tr ? "Kapatmak için Esc'ye bas ya da dışarı tıkla." : "Press Esc or click outside to close."}</p>
      </div>
    </div>,
    document.body,
  );
}
