"use client";

import { useState } from "react";
import Link from "next/link";
import { BookOpen, Check, Eye, EyeOff } from "lucide-react";
import type { PracticeLevel } from "@/lib/daily-practice/content";
import type { SelectedDailyLesson } from "@/lib/daily-practice/learning-types";
import PracticeGuide from "./PracticeGuide";
import { usePracticeLibrary } from "./PracticeLibraryProvider";
import styles from "./daily-practice.module.css";
import AnnotatedText from "./AnnotatedText";
import { ListenButton, VoiceRateToggle } from "./speech";

export default function StoryReader({ lesson, level, locale, userId, complete, onComplete, nextHref }: {
  lesson: SelectedDailyLesson; level: PracticeLevel; locale: string; userId: string; complete: boolean; onComplete: () => void; nextHref: string;
}) {
  const tr = locale === "tr";
  const [cover, setCover] = useState(false);
  const content = lesson.content;
  const { guides } = usePracticeLibrary();
  return <div className={styles.stack}>
    <div className={styles.readingLayout}>
      <section className={styles.panel} aria-labelledby="story-title">
        <div className={styles.sectionHeading}><span className={styles.kicker}><BookOpen size={17} />{tr ? "Günlük okuma" : "Daily reading"}</span><span className={styles.levelBadge}>{level}</span></div>
        <h2 id="story-title" lang="en" className={styles.storyTitle}>{lesson.title}</h2>
        <div className="mb-4 flex flex-wrap items-center gap-2"><ListenButton text={[lesson.title, ...content.paragraphs]} locale={locale} label={tr ? "Hikâyeyi dinle" : "Listen to the story"} /><VoiceRateToggle locale={locale} /></div>
        <div className={styles.tip}><strong>{tr ? "Okuma stratejin" : "Your reading strategy"}</strong><p lang="en">{guides.reading.steps[0]}</p></div>
        <AnnotatedText className={styles.storyText} paragraphs={content.paragraphs} locale={locale} storageKey={`netfener:practice:v1:${userId}:notes:story:${level}:${lesson.id}`} />
        <div className={styles.readingFooter}><button className={complete ? styles.completedButton : styles.secondary} onClick={onComplete} disabled={complete}><Check size={17} />{complete ? (tr ? "Hikâye tamamlandı" : "Story completed") : (tr ? "Okumayı tamamladım" : "I've finished reading")}</button><Link className={styles.primary} href={nextHref}>{tr ? "Teste geç" : "Take the story quiz"}</Link></div>
      </section>
      <aside className={styles.vocabulary} aria-labelledby="vocabulary-title">
        <div className={styles.sectionHeading}><h2 id="vocabulary-title">{tr ? "Kelimeleri keşfet" : "Words to take with you"}</h2><BookOpen size={20} /></div>
        <p>{tr ? "Anlamları incele, sonra gizleyip kendini dene. Her kelimeyle kendi cümleni kur." : "Explore the meanings, then cover them and recall each word. Make a sentence of your own."}</p>
        <button className={styles.coverButton} aria-pressed={cover} onClick={() => setCover(!cover)}>{cover ? <Eye size={16} /> : <EyeOff size={16} />}{cover ? (tr ? "Anlamları göster" : "Show meanings") : (tr ? "Anlamları gizle" : "Cover meanings")}</button>
        <div className={styles.wordList}>{content.vocabulary.map(item => <details key={`${item.word}:${cover}`} open={!cover} className={styles.word}><summary lang="en"><span className="inline-flex items-center gap-2">{item.word}<ListenButton compact text={[item.word, item.example]} locale={locale} /></span></summary><div lang="en"><p>{item.meaning}</p><blockquote>{item.example}</blockquote></div></details>)}</div>
      </aside>
    </div>
    <PracticeGuide skill="reading" level={level} locale={locale} />
  </div>;
}
