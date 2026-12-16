"use client";

import { useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import styles from "./daily-practice.module.css";
import ZoomBox from "./ZoomBox";

export type PictureSlide = { picture: string; kicker: string; headline: string; body?: ReactNode };

/**
 * A picture slideshow: a big emoji scene, a headline and text on each slide. Moved by Previous / Next,
 * the dots, arrow keys or a swipe; clicking a slide opens it on its own, full screen.
 */
export default function PictureSlides({ slides, label, locale }: { slides: PictureSlide[]; label: string; locale: string }) {
  const tr = locale === "tr";
  const [index, setIndex] = useState(0);
  const startX = useRef<number | null>(null);
  const last = slides.length - 1;
  const step = (delta: number) => setIndex(current => Math.max(0, Math.min(last, current + delta)));

  const onKey = (event: KeyboardEvent) => {
    if (event.key === "ArrowRight") { event.preventDefault(); step(1); }
    if (event.key === "ArrowLeft") { event.preventDefault(); step(-1); }
  };
  const onDown = (event: PointerEvent) => { startX.current = event.clientX; };
  const onUp = (event: PointerEvent) => {
    if (startX.current === null) return;
    const delta = event.clientX - startX.current;
    startX.current = null;
    if (Math.abs(delta) > 40) step(delta < 0 ? 1 : -1);
  };

  const controls = <Controls index={index} total={slides.length} tr={tr} onStep={step} onJump={setIndex} />;

  return <div className={styles.picSlider} role="region" aria-roledescription={tr ? "slayt gösterisi" : "carousel"} aria-label={label} tabIndex={0} onKeyDown={onKey}>
    <ZoomBox label={tr ? "slayt" : "this slide"} locale={locale} zoomed={<div><Slide slide={slides[index]} big />{controls}</div>}>
      <div className={styles.formViewport} onPointerDown={onDown} onPointerUp={onUp} onPointerCancel={() => { startX.current = null; }}>
        <div className={styles.formTrack} style={{ transform: `translateX(-${index * 100}%)` }}>
          {slides.map((slide, slideIndex) => <div key={slide.headline} className={styles.formSlide} role="group"
            aria-roledescription={tr ? "slayt" : "slide"} aria-label={`${slideIndex + 1} / ${slides.length}`}
            aria-hidden={slideIndex !== index} inert={slideIndex !== index}>
            <Slide slide={slide} />
          </div>)}
        </div>
      </div>
    </ZoomBox>
    {controls}
  </div>;
}

function Slide({ slide, big }: { slide: PictureSlide; big?: boolean }) {
  return <div className={big ? styles.picSlideBig : styles.picSlide} lang="en">
    <div className={styles.picArt} aria-hidden="true">{slide.picture}</div>
    <div className={styles.picText}>
      <p className={styles.formSlideCount}>{slide.kicker}</p>
      <p className={styles.picHeadline}>{slide.headline}</p>
      {slide.body && <div className={styles.picBody}>{slide.body}</div>}
    </div>
  </div>;
}

function Controls({ index, total, tr, onStep, onJump }: { index: number; total: number; tr: boolean; onStep: (delta: number) => void; onJump: (index: number) => void }) {
  return <div className={styles.formNav}>
    <button type="button" className={styles.formNavButton} onClick={() => onStep(-1)} disabled={index === 0}>← {tr ? "Önceki" : "Previous"}</button>
    <div className={styles.formDots}>
      {Array.from({ length: total }, (_, dot) => <button key={dot} type="button" onClick={() => onJump(dot)}
        className={dot === index ? styles.picDotActive : styles.picDot} aria-label={`${tr ? "Slayt" : "Slide"} ${dot + 1}`} aria-current={dot === index} />)}
    </div>
    <button type="button" className={styles.formNavButton} onClick={() => onStep(1)} disabled={index === total - 1}>{tr ? "Sonraki" : "Next"} →</button>
  </div>;
}
