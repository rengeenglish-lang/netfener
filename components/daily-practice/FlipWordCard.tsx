"use client";

import { Lightbulb, RefreshCw } from "lucide-react";
import type { KeyboardEvent } from "react";
import type { PracticeVocabulary } from "@/lib/daily-practice/content";
import { POS_LABELS, POS_LABELS_EN } from "@/lib/vocabulary/levels";
import { ListenButton } from "./speech";
import styles from "./daily-practice.module.css";

/** Bolds the word inside its example sentence, as on the Kelime Motoru cards. */
function highlight(sentence: string, word: string) {
  const core = word.replace(/\s*\(.*?\)\s*/g, "").trim();
  const at = core ? sentence.toLocaleLowerCase("en").indexOf(core.toLocaleLowerCase("en")) : -1;
  if (at < 0) return sentence;
  return <>{sentence.slice(0, at)}<strong>{sentence.slice(at, at + core.length)}</strong>{sentence.slice(at + core.length)}</>;
}

/**
 * A vocabulary card that flips like the Kelime Motoru cards: the word on the front, and the meaning,
 * example, translation and tip on the dark back. Tap, Enter or Space flips it.
 */
export default function FlipWordCard({ item, level, locale, flipped, onFlip, highlightText }: { item: PracticeVocabulary; level: string; locale: string; flipped: boolean; onFlip: () => void; highlightText?: string }) {
  const tr = locale === "tr";
  // English is the default; the Turkish meaning, translation and tip appear only on the Turkish site.
  const meaning = tr && item.meaningTr ? item.meaningTr : item.meaning;
  const translation = tr ? item.translation : undefined;
  const tip = tr ? item.tip : undefined;
  const pos = item.pos === "idiom" ? (tr ? "deyim" : "idiom") : item.pos ? (tr ? POS_LABELS : POS_LABELS_EN)[item.pos] ?? item.pos : null;
  const onKey = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.target !== event.currentTarget) return;
    if (event.key === "Enter" || event.key === " ") { event.preventDefault(); onFlip(); }
  };
  return (
    <div className={styles.flipScene}>
      <div
        role="button"
        tabIndex={0}
        aria-pressed={flipped}
        aria-label={flipped ? `${item.word}: ${meaning}. ${tr ? "Kartı çevir" : "Flip the card"}` : `${item.word}. ${tr ? "Anlamını görmek için çevir" : "Flip to see the meaning"}`}
        className={`${styles.flipCard} ${flipped ? styles.flipped : ""}`}
        onClick={onFlip}
        onKeyDown={onKey}
      >
        <div className={styles.flipFront} aria-hidden={flipped}>
          <span className={styles.flipLevel}>{level}</span>
          {pos ? <span className={styles.flipPos}>{pos}</span> : null}
          <p lang="en" className={`${styles.flipWord} ${item.word.length > 18 ? styles.flipWordLong : ""}`}>{item.word}</p>
          <ListenButton text={item.word} locale={locale} />
          <p className={styles.flipHint}><RefreshCw size={12} aria-hidden="true" /> {tr ? "Çevirmek için dokun" : "Tap to flip"}</p>
        </div>
        <div className={styles.flipBack} aria-hidden={!flipped}>
          {pos ? <p className={styles.flipBackPos}>{pos}</p> : null}
          <p className={styles.flipMeaning} lang={meaning === item.meaningTr ? "tr" : "en"}>{meaning}</p>
          {meaning !== item.meaning ? <p lang="en" className={styles.flipDefinition}>{item.meaning}</p> : null}
          <div className={styles.flipExample}>
            <p lang="en">{highlight(item.example, highlightText ?? item.word)}</p>
            {translation ? <p lang="tr" className={styles.flipTranslation}>{translation}</p> : null}
            <ListenButton text={item.example} locale={locale} label={tr ? "Cümleyi dinle" : "Listen to the sentence"} className={styles.flipListen} />
          </div>
          {tip ? <p className={styles.flipTip} lang="tr"><Lightbulb size={15} aria-hidden="true" /> {tip}</p> : null}
        </div>
      </div>
    </div>
  );
}
