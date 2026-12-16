"use client";

import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import type { FormGuide as FormGuideData } from "@/lib/daily-practice/learning-types";
import styles from "./daily-practice.module.css";
import ZoomBox from "./ZoomBox";

/**
 * "How to form it": who uses which form, then each form (positive, negative, questions, short
 * answers, or the topic's own cases) as slides the learner clicks or swipes through, then the rules.
 */
export default function FormGuide({ guide, locale }: { guide?: FormGuideData; locale: string }) {
  if (!guide) return null;
  const tr = locale === "tr";
  return <section className={styles.formGuide} aria-labelledby="form-guide-title">
    <h3 id="form-guide-title" className={styles.formGuideTitle}>{tr ? "Nasıl kurulur? Adım adım" : "How to form it, step by step"}</h3>
    {guide.table && <ZoomBox label={tr ? "biçim tablosu" : "the form table"} locale={locale}><div className={styles.chartTableWrap}><table className={styles.chartTable} lang="en">
      <caption className={styles.formGuideCaption}>{tr ? "Kim hangi biçimi kullanır" : "Who uses which form"}</caption>
      <thead><tr>{guide.table.head.map((cell, index) => <th key={index} scope="col">{cell}</th>)}</tr></thead>
      <tbody>{guide.table.rows.map((row, index) => <tr key={index}>{row.map((cell, cellIndex) => cellIndex === 0
        ? <th key={cellIndex} scope="row">{cell}</th>
        : <td key={cellIndex}>{cell}</td>)}</tr>)}</tbody>
    </table></div></ZoomBox>}
    <FormSlides steps={guide.steps} tr={tr} locale={locale} />
    <ZoomBox label={tr ? "kurallar" : "the rules"} locale={locale}><div className={styles.formRemember}>
      <strong>{tr ? "Unutma" : "Remember"}</strong>
      <ul lang="en">{guide.remember.map(rule => <li key={rule}>{rule}</li>)}</ul>
    </div></ZoomBox>
  </section>;
}

function FormSlides({ steps, tr, locale }: { steps: FormGuideData["steps"]; tr: boolean; locale: string }) {
  const [index, setIndex] = useState(0);
  const startX = useRef<number | null>(null);
  const last = steps.length - 1;
  const clamp = (value: number) => Math.max(0, Math.min(last, value));
  const go = (next: number) => setIndex(clamp(next));
  const step = (delta: number) => setIndex(current => clamp(current + delta));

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

  return <div className={styles.formSlider} role="region" aria-roledescription={tr ? "slayt gösterisi" : "carousel"} aria-label={tr ? "Biçimler" : "Forms"} tabIndex={0} onKeyDown={onKey}>
    <div className={styles.formTabs} role="tablist" aria-label={tr ? "Biçim seç" : "Choose a form"}>
      {steps.map((step, stepIndex) => <button key={step.label} type="button" role="tab" aria-selected={stepIndex === index}
        className={stepIndex === index ? styles.formTabActive : styles.formTab} onClick={() => go(stepIndex)} lang="en">
        <span aria-hidden="true">{stepIndex + 1}</span>{step.label}
      </button>)}
    </div>
    <ZoomBox label={tr ? "slayt" : "this slide"} locale={locale}
      zoomed={<SlideZoom steps={steps} index={index} tr={tr} onStep={step} />}>
    <div className={styles.formViewport} onPointerDown={onDown} onPointerUp={onUp} onPointerCancel={() => { startX.current = null; }}>
      <div className={styles.formTrack} style={{ transform: `translateX(-${index * 100}%)` }}>
        {steps.map((step, stepIndex) => <div key={step.label} className={styles.formSlide} role="tabpanel"
          aria-roledescription={tr ? "slayt" : "slide"} aria-label={`${stepIndex + 1} / ${steps.length}: ${step.label}`}
          aria-hidden={stepIndex !== index} inert={stepIndex !== index} lang="en">
          <p className={styles.formSlideCount}>{tr ? "Adım" : "Step"} {stepIndex + 1} / {steps.length}</p>
          <p className={styles.formLabel}>{step.label}</p>
          <p className={styles.formPattern}>{step.pattern}</p>
          <ul className={styles.formExamples}>{step.examples.map(example => <li key={example}>{example}</li>)}</ul>
        </div>)}
      </div>
    </div>
    </ZoomBox>
    <div className={styles.formNav}>
      <button type="button" className={styles.formNavButton} onClick={() => step(-1)} disabled={index === 0}>
        ← {tr ? "Önceki" : "Previous"}
      </button>
      <div className={styles.formDots} aria-hidden="true">
        {steps.map((step, stepIndex) => <span key={step.label} className={stepIndex === index ? styles.formDotActive : styles.formDot} />)}
      </div>
      <button type="button" className={styles.formNavButton} onClick={() => step(1)} disabled={index === last}>
        {tr ? "Sonraki" : "Next"} →
      </button>
    </div>
  </div>;
}

/** One slide on its own, enlarged, with its own Previous / Next so learners can keep going full screen. */
function SlideZoom({ steps, index, tr, onStep }: { steps: FormGuideData["steps"]; index: number; tr: boolean; onStep: (delta: number) => void }) {
  const slide = steps[index];
  return <div className={styles.slideZoom} lang="en">
    <p className={styles.formSlideCount}>{tr ? "Adım" : "Step"} {index + 1} / {steps.length}</p>
    <p className={styles.slideZoomLabel}>{slide.label}</p>
    <p className={styles.slideZoomPattern}>{slide.pattern}</p>
    <ul className={styles.slideZoomExamples}>{slide.examples.map(example => <li key={example}>{example}</li>)}</ul>
    <div className={styles.formNav}>
      <button type="button" className={styles.formNavButton} onClick={() => onStep(-1)} disabled={index === 0}>← {tr ? "Önceki" : "Previous"}</button>
      <div className={styles.formDots} aria-hidden="true">{steps.map((step, stepIndex) => <span key={step.label} className={stepIndex === index ? styles.formDotActive : styles.formDot} />)}</div>
      <button type="button" className={styles.formNavButton} onClick={() => onStep(1)} disabled={index === steps.length - 1}>{tr ? "Sonraki" : "Next"} →</button>
    </div>
  </div>;
}
