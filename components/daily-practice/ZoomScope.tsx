"use client";

import { useRef, useState, type MouseEvent, type PointerEvent, type ReactNode } from "react";
import styles from "./daily-practice.module.css";
import { ZoomDialog } from "./ZoomBox";

/** Content boxes anywhere in the practice hub that open full screen when clicked. */
const BOX_CLASSES = [
  styles.tip, styles.transcript, styles.storyText, styles.lessonFocus, styles.flashcard,
  styles.lessonContext, styles.practiceDirections, styles.rule, styles.modelAnswer,
];
const SELECTOR = BOX_CLASSES.filter(Boolean).map(name => `.${name.split(" ")[0]}`).join(", ");
// Words in reading texts open their own highlight/note box instead (see AnnotatedText).
const IGNORE = "button, a, input, select, textarea, summary, label, details, [role=tab], [role=dialog], [contenteditable], [data-word]";

/**
 * Wraps the whole practice hub. Clicking a content box — tips, goals, reading
 * texts, stories, flashcards, task prompts, model answers — shows a copy of it alone, full screen.
 * Boxes that already have their own full-screen view (charts, slides, pictures) keep it.
 */
export default function ZoomScope({ children, locale }: { children: ReactNode; locale: string }) {
  const tr = locale === "tr";
  const [html, setHtml] = useState<string | null>(null);
  const start = useRef<{ x: number; y: number } | null>(null);

  const boxFrom = (target: EventTarget | null) => {
    const element = target as HTMLElement | null;
    if (!element || !SELECTOR || element.closest(IGNORE) || element.closest(`.${styles.zoomable}`)) return null;
    return element.closest<HTMLElement>(SELECTOR);
  };
  const open = (box: HTMLElement) => {
    const copy = box.cloneNode(true) as HTMLElement;
    copy.querySelectorAll("button, input, select, textarea, [id]").forEach(node => {
      if (node.matches("button, input, select, textarea")) node.remove(); else node.removeAttribute("id");
    });
    setHtml(copy.outerHTML);
  };

  const onPointerDown = (event: PointerEvent) => { start.current = { x: event.clientX, y: event.clientY }; };
  const onClick = (event: MouseEvent) => {
    const box = boxFrom(event.target);
    if (!box) return;
    const from = start.current;
    if (from && Math.hypot(event.clientX - from.x, event.clientY - from.y) > 8) return;
    if (window.getSelection()?.toString().trim()) return; // let people select text
    open(box);
  };

  return <div className={styles.zoomScope} onPointerDown={onPointerDown} onClick={onClick}>
    {children}
    {html !== null && <ZoomDialog label={tr ? "Tam ekran" : "Full screen"} tr={tr} onClose={() => setHtml(null)}>
      <div className={styles.zoomCopy} dangerouslySetInnerHTML={{ __html: html }} />
    </ZoomDialog>}
  </div>;
}
