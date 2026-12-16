"use client";

import { Lightbulb } from "lucide-react";
import { useId } from "react";
import type { PracticeLevel } from "@/lib/daily-practice/content";
import type { GuidedSkill } from "@/lib/daily-practice/guide-types";
import { usePracticeLibrary } from "./PracticeLibraryProvider";
import styles from "./daily-practice.module.css";

const names: Record<GuidedSkill, [string, string]> = {
  grammar: ["grammar", "dil bilgisi"], vocabulary: ["vocabulary", "kelime bilgisi"],
  reading: ["reading", "okuma"], speaking: ["speaking", "konuşma"], writing: ["writing", "yazma"],
};

export default function PracticeGuide({ skill, level, locale }: { skill: GuidedSkill; level: PracticeLevel; locale: string }) {
  const { guides } = usePracticeLibrary();
  const guide = guides[skill];
  const tr = locale === "tr";
  const titleId = useId();
  return <section className={`${styles.panel} ${styles.studyGuide}`} aria-labelledby={titleId}>
    <p className={styles.kicker}><Lightbulb size={18} aria-hidden="true" />{level} · {tr ? "Çalışma rehberin" : "Your study guide"}</p>
    <h2 id={titleId} className={styles.subheading}>{tr ? `${names[skill][1]} pratiğinden daha fazlasını kazan` : `Get more from ${names[skill][0]} practice`}</h2>
    <p className={styles.rule} lang="en">{guide.focus}</p>
    <details className={styles.studySteps}>
      <summary>{tr ? "Adımlar, açıklamalı örnek ve öz değerlendirme" : "Steps, a worked example and a self-check"}</summary>
      <ol className={styles.preparationList} lang="en">{guide.steps.map(step => <li key={step}>{step}</li>)}</ol>
      <div className={styles.workedExample}>
        <h3>{tr ? "Yöntemi gösteren kısa bir örnek" : "A mini example of the method"}</h3>
        <p className={styles.smallNote}>{tr ? "Bu örnek çalışma yöntemini gösterir. Şu anki dersinin yanıtı değildir." : "This demonstrates the approach; it is separate from your current lesson."}</p>
        <p lang="en"><strong>{tr ? "Görev: " : "Task: "}</strong>{guide.example.task}</p>
        <blockquote lang="en">{guide.example.response}</blockquote>
        <p lang="en"><strong>{tr ? "Neden işe yarıyor: " : "Why it works: "}</strong>{guide.example.whyItWorks}</p>
      </div>
      <h3 className={styles.subheading}>{tr ? "Kendi yanıtını kontrol et" : "Check your own response"}</h3>
      <div className={styles.checklist}>{guide.selfCheck.map(point => <label key={point}><input type="checkbox" /><span lang="en">{point}</span></label>)}</div>
      <div className={styles.tip}><strong>{tr ? "Bir adım daha dene" : "Try the next step"}</strong><p lang="en">{guide.stretch}</p></div>
    </details>
  </section>;
}
