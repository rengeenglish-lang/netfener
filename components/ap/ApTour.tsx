"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Compass, X } from "lucide-react";
import { claimTourAutoStartAction, stopTourAutoStartAction } from "@/app/actions/ap-tour";
import { visibleSteps, type TourStep } from "@/lib/ap-tour";
import { t } from "@/lib/i18n";
import { useLocale } from "@/components/i18n/LocaleProvider";

type Rect = { top: number; left: number; width: number; height: number };
const PAD = 8;
const CARD_W = 360;

/**
 * The server's answer, asked once per page load and shared: a layout can mount the page twice,
 * and a second ask would find the visit already counted. Cleared when the address changes.
 */
let claim: { path: string; answer: Promise<boolean> } | null = null;
function claimOnce() {
  const path = window.location.pathname + window.location.search;
  if (!claim || claim.path !== path) claim = { path, answer: claimTourAutoStartAction().catch(() => false) };
  return claim.answer;
}

const findTarget = (target?: string) => (target ? document.querySelector<HTMLElement>(`[data-tour="${target}"]`) : null);
/** Shown means on the page and laid out (a sidebar hidden on a phone has no size). */
const shown = (el: HTMLElement | null) => Boolean(el && el.getClientRects().length && el.offsetWidth + el.offsetHeight > 0);

/**
 * The AP dashboard tour. "Take the tour" opens it; with `autoStart` it opens by itself once the
 * server confirms this visit still has an automatic opening left. Each step highlights one part of
 * the page; Esc closes it, the arrow keys move between steps.
 */
export function ApTour({ steps: allSteps, autoStart = false, className = "" }: { steps: TourStep[]; autoStart?: boolean; className?: string }) {
  const locale = useLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const [steps, setSteps] = useState<TourStep[]>([]);
  const [index, setIndex] = useState(-1);
  const [rect, setRect] = useState<Rect | null>(null);
  const [auto, setAuto] = useState(false);
  const [narrow, setNarrow] = useState(false);
  const [cardH, setCardH] = useState(260);
  const card = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const open = index >= 0;
  const step = open ? steps[index] : null;

  const start = useCallback((automatic: boolean) => {
    const list = visibleSteps(allSteps, (t) => shown(findTarget(t)));
    if (!list.length) return;
    setSteps(list);
    setAuto(automatic);
    setIndex(0);
  }, [allSteps]);

  const close = useCallback(() => {
    setIndex(-1);
    setRect(null);
    opener.current?.focus();
  }, []);

  // Opens by itself only after the server counts this visit (two tabs at once: one opens).
  useEffect(() => {
    if (!autoStart) return;
    let live = true;
    claimOnce().then((ok) => { if (ok && live) start(true); });
    return () => { live = false; };
  }, [autoStart, start]);

  // Finds the step's element, scrolls it into view and follows it as the page moves.
  useLayoutEffect(() => {
    if (!step) return;
    const el = findTarget(step.target);
    const measure = () => {
      setNarrow(window.innerWidth < 640);
      if (!el || !shown(el)) return setRect(null);
      const r = el.getBoundingClientRect();
      setRect({ top: r.top - PAD, left: r.left - PAD, width: r.width + PAD * 2, height: r.height + PAD * 2 });
    };
    if (el && shown(el)) {
      const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      // On a phone the card sits at the bottom, so the part goes to the top, above it.
      el.scrollIntoView({ block: window.innerWidth < 640 ? "start" : "center", behavior: still ? "auto" : "smooth" });
    }
    measure();
    const again = () => requestAnimationFrame(measure);
    window.addEventListener("resize", again);
    window.addEventListener("scroll", again, true);
    const settle = window.setTimeout(measure, 450);
    return () => {
      window.removeEventListener("resize", again);
      window.removeEventListener("scroll", again, true);
      window.clearTimeout(settle);
    };
  }, [step]);

  // The card's real height, so it is placed where it fits whole.
  useLayoutEffect(() => {
    if (open && card.current) setCardH(card.current.offsetHeight);
  }, [open, index, narrow]);

  useEffect(() => {
    if (!open) return;
    card.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      else if (e.key === "ArrowRight") setIndex((i) => Math.min(i + 1, steps.length - 1));
      else if (e.key === "ArrowLeft") setIndex((i) => Math.max(i - 1, 0));
      else if (e.key === "Tab" && card.current) {
        // Keeps keyboard focus inside the card while the tour is open.
        const items = [...card.current.querySelectorAll<HTMLElement>("button")];
        if (!items.length) return;
        const first = items[0], last = items[items.length - 1];
        if (e.shiftKey && (document.activeElement === first || document.activeElement === card.current)) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, steps.length, close, index]);

  const last = index === steps.length - 1;
  const cardStyle = (): React.CSSProperties => {
    if (narrow) return { left: 12, right: 12, bottom: 12 };
    const vw = window.innerWidth, vh = window.innerHeight;
    if (!rect) return { left: Math.max(16, (vw - CARD_W) / 2), top: Math.max(16, vh / 2 - 140), width: CARD_W };
    const left = Math.min(Math.max(16, rect.left), vw - CARD_W - 16);
    const below = rect.top + rect.height + 12;
    // Below the element if there is room, else above it, else beside the top of the screen.
    if (below + cardH + 16 < vh) return { left, top: below, width: CARD_W };
    if (rect.top - 12 - cardH > 16) return { left, top: rect.top - 12 - cardH, width: CARD_W };
    // A part taller than the screen: the card goes beside it if there is room, else in the lower corner.
    if (rect.left + rect.width + 16 + CARD_W < vw) return { left: rect.left + rect.width + 16, top: Math.max(16, vh - cardH - 16), width: CARD_W };
    return { left: vw - CARD_W - 16, top: Math.max(16, vh - cardH - 16), width: CARD_W };
  };

  return (
    <>
      <button ref={opener} type="button" data-tour="ap-tour" onClick={() => start(false)} className={`ghost-button inline-flex items-center gap-1.5 ${className}`}>
        <Compass size={16} aria-hidden="true" /> {L("Turu başlat", "Take the tour")}
      </button>
      {open && step ? createPortal(
        <div className="fixed inset-0 z-[400]" role="presentation">
          {/* The dimmed page, with a hole around the highlighted part. Clicking it does nothing, so a stray click can't end the tour. */}
          {rect ? (
            <div aria-hidden="true" className="pointer-events-none fixed rounded-2xl ring-4 ring-[color:var(--brand)] transition-all duration-300 motion-reduce:transition-none" style={{ top: rect.top, left: rect.left, width: rect.width, height: rect.height, boxShadow: "0 0 0 9999px rgba(8, 26, 17, 0.62)" }} />
          ) : (
            <div aria-hidden="true" className="fixed inset-0 bg-[rgba(8,26,17,0.62)]" />
          )}
          <div
            ref={card}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-labelledby="ap-tour-title"
            aria-describedby="ap-tour-body"
            lang={locale}
            className="fixed rounded-2xl border border-[color:var(--border)] bg-[color:var(--surface)] p-5 text-left shadow-2xl outline-none"
            style={cardStyle()}
          >
            <div className="flex items-start justify-between gap-3">
              <p className="text-xs font-bold uppercase tracking-wider text-[color:var(--brand)]" aria-live="polite">{L(`Adım ${index + 1} / ${steps.length}`, `Step ${index + 1} of ${steps.length}`)}</p>
              <button type="button" onClick={close} aria-label={L("Turu kapat", "Close the tour")} className="-m-1 rounded-full p-1 text-[color:var(--muted)] hover:bg-[color:var(--canvas)]"><X size={18} aria-hidden="true" /></button>
            </div>
            <h2 id="ap-tour-title" className="mt-2 text-lg font-black">{step.title}</h2>
            <p id="ap-tour-body" className="mt-1.5 text-sm leading-6 text-[color:var(--muted)]">{step.body}</p>
            <div className="mt-4 flex items-center gap-1" aria-hidden="true">
              {steps.map((_, i) => <span key={i} className={`h-1.5 flex-1 rounded-full ${i <= index ? "bg-[color:var(--brand)]" : "bg-[color:var(--border)]"}`} />)}
            </div>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
              <button type="button" onClick={close} className="text-sm font-semibold text-[color:var(--muted)] underline">{last ? L("Kapat", "Close") : L("Turu geç", "Skip tour")}</button>
              <div className="flex gap-2">
                {index > 0 ? <button type="button" onClick={() => setIndex(index - 1)} className="ghost-button text-sm">{L("Geri", "Back")}</button> : null}
                <button type="button" onClick={() => (last ? close() : setIndex(index + 1))} className="primary-button text-sm">{last ? L("Bitir", "Finish") : L("İleri", "Next")}</button>
              </div>
            </div>
            {auto ? (
              <button type="button" onClick={() => { void stopTourAutoStartAction(); setAuto(false); close(); }} className="mt-3 text-xs text-[color:var(--muted)] underline">{L("Tur bir daha kendiliğinden açılmasın", "Don’t open the tour by itself again")}</button>
            ) : null}
          </div>
        </div>,
        document.body,
      ) : null}
    </>
  );
}
