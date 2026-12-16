"use client";

import { useState } from "react";
import styles from "./daily-practice.module.css";
import ZoomBox from "./ZoomBox";

const COLOURS = ["color-mix(in srgb, #fbc904 47%, var(--surface))", "color-mix(in srgb, #1be461 30%, var(--surface))", "color-mix(in srgb, var(--accent) 18%, var(--surface))", "color-mix(in srgb, #eb148e 20%, var(--surface))", "color-mix(in srgb, var(--accent) 12%, var(--surface))", "color-mix(in srgb, #fc8803 34%, var(--surface))"];

/** Discussion questions as colourful cards. A dice button picks one at random; any card opens full screen. */
export default function DiscussionCards({ questions, locale }: { questions: string[]; locale: string }) {
  const tr = locale === "tr";
  const [picked, setPicked] = useState<number | null>(null);
  const roll = () => setPicked(current => {
    if (questions.length < 2) return 0;
    let next = Math.floor(Math.random() * questions.length);
    if (next === current) next = (next + 1) % questions.length;
    return next;
  });

  return <section className={styles.panel} aria-labelledby="discussion-title">
    <div className={styles.discussHead}>
      <h3 id="discussion-title" className={styles.formGuideTitle}>💬 {tr ? "Hadi konuşalım" : "Let's talk about it"}</h3>
      <button type="button" className={styles.discussRoll} onClick={roll}>🎲 {tr ? "Benim için bir soru seç" : "Pick a question for me"}</button>
    </div>
    <p className={styles.rule}>{tr
      ? "Bir partnerle ya da sınıfta konuş. Her yanıtı bir nedenle ve bir örnekle destekle. Tam ekran için karta tıkla."
      : "Talk with a partner or your class. Give a reason and an example for each answer. Click a card to show it full screen."}</p>
    <ol className={styles.discussGrid} lang="en">
      {questions.map((question, index) => <li key={question}>
        <ZoomBox label={tr ? "soru" : "this question"} locale={locale}
          zoomed={<div className={styles.discussBig} style={{ background: COLOURS[index % COLOURS.length] }}><span>{index + 1}</span><p>{question}</p></div>}>
          <div className={picked === index ? styles.discussCardPicked : styles.discussCard} style={{ background: COLOURS[index % COLOURS.length] }}>
            <span className={styles.discussNumber}>{index + 1}</span>
            <p>{question}</p>
            {picked === index && <strong className={styles.discussBadge}>{tr ? "Senin sorun!" : "Your question!"}</strong>}
          </div>
        </ZoomBox>
      </li>)}
    </ol>
  </section>;
}
