import Link from "next/link";
import { ArrowLeft, ArrowRight, Check, LayoutGrid } from "lucide-react";
import type { ReactNode } from "react";
import styles from "./daily-practice.module.css";

export type FlowStep = { id: string; label: string; done?: boolean };

/**
 * The "where am I" bar at the top of a lesson: its position in the level ("Lesson 5 of 60"),
 * a progress bar, and numbered steps that jump to each part of the lesson.
 */
export function LessonSteps({ position, total, steps, locale }: { position: number; total: number; steps: FlowStep[]; locale: string }) {
  const tr = locale === "tr";
  return <nav className={styles.flowBar} aria-label={tr ? "Ders adımları" : "Lesson steps"}>
    <div className={styles.flowMeta}>
      <span>{tr ? `Ders ${position} / ${total}` : `Lesson ${position} of ${total}`}</span>
      <div className={styles.flowTrack} role="progressbar" aria-valuemin={1} aria-valuemax={total} aria-valuenow={position} aria-label={tr ? "Seviyedeki konum" : "Position in this level"}><i style={{ width: `${Math.max(4, Math.round(position / total * 100))}%` }} /></div>
    </div>
    <ol className={styles.flowSteps}>{steps.map((step, index) => <li key={step.id}>
      <a href={`#${step.id}`} data-done={step.done || undefined}>
        <b aria-hidden="true">{step.done ? <Check size={14} /> : index + 1}</b>
        <span>{step.label}</span>
        {step.done && <span className="sr-only">{tr ? "(tamamlandı)" : "(done)"}</span>}
      </a>
    </li>)}</ol>
  </nav>;
}

/** A numbered heading that marks where each step of the lesson starts. */
export function StepMarker({ id, number, title, hint }: { id: string; number: number; title: string; hint: string }) {
  return <div id={id} className={styles.stepMarker}>
    <b aria-hidden="true">{number}</b>
    <div><h2>{title}</h2><p>{hint}</p></div>
  </div>;
}

type PagerLesson = { href: string; title: string } | null;

/** Previous / next lesson buttons at the end of a lesson, plus a way back to the list. */
export function LessonPager({ previous, next, listHref, locale, children }: { previous: PagerLesson; next: PagerLesson; listHref: string; locale: string; children?: ReactNode }) {
  const tr = locale === "tr";
  return <nav className={styles.lessonPager} aria-label={tr ? "Ders gezinme" : "Lesson navigation"}>
    {children}
    <div className={styles.pagerRow}>
      {previous ? <Link className={styles.pagerLink} href={previous.href}><ArrowLeft size={18} aria-hidden="true" /><span><small>{tr ? "Önceki ders" : "Previous lesson"}</small><b lang="en">{previous.title}</b></span></Link> : <span />}
      {next ? <Link className={`${styles.pagerLink} ${styles.pagerNext}`} href={next.href}><span><small>{tr ? "Sonraki ders" : "Next lesson"}</small><b lang="en">{next.title}</b></span><ArrowRight size={18} aria-hidden="true" /></Link>
        : <Link className={`${styles.pagerLink} ${styles.pagerNext}`} href={listHref}><span><small>{tr ? "Seviyenin sonu" : "End of this level"}</small><b>{tr ? "Tüm derslere dön" : "Back to all lessons"}</b></span><LayoutGrid size={18} aria-hidden="true" /></Link>}
    </div>
    <Link className={styles.pagerList} href={listHref}><LayoutGrid size={15} aria-hidden="true" />{tr ? "Tüm dersleri gör" : "See all lessons"}</Link>
  </nav>;
}

/** Builds previous/next links from an ordered lesson list. */
export function neighbours<T extends { id: string; title: string }>(lessons: T[], id: string, href: (id: string) => string) {
  const index = lessons.findIndex(item => item.id === id);
  const link = (item: T | undefined) => item ? { href: href(item.id), title: item.title } : null;
  return { position: index + 1, total: lessons.length, previous: link(lessons[index - 1]), next: link(lessons[index + 1]) };
}
