"use client";

import { useState } from "react";
import type { PracticeLevel } from "@/lib/daily-practice/content";
import { getLessonIndex } from "@/lib/daily-practice/schedule";
import { usePracticeLibrary } from "./PracticeLibraryProvider";
import WordGames from "./WordGames";
import styles from "./daily-practice.module.css";

export default function TopicWordGames({ level, locale, userId, date }: { level: PracticeLevel; locale: string; userId: string; date: string }) {
  const { vocabulary, counts } = usePracticeLibrary();
  const [topicId, setTopicId] = useState(vocabulary[getLessonIndex(date, vocabulary.length)].id);
  const topic = vocabulary.find(item => item.id === topicId) || vocabulary[0];
  const tr = locale === "tr";
  return <div className={styles.stack}>
    <section className={styles.panel}>
      <h2 className={styles.subheading}>{tr ? "Çalışacağın konuyu seç" : "Choose the words you want to practise"}</h2>
      <p className={styles.rule}>{tr ? `${counts.vocabulary} konudaki ${counts.words} kelime ve ifadeye ulaş. Cümle kurma oyununda bu konunun örneklerini kullan.` : `Explore ${counts.words} words and expressions across ${counts.vocabulary} topics. The sentence builder uses examples from your selected topic.`}</p>
      <label className={styles.gameTopic}><span>{tr ? "Kelime konusu" : "Vocabulary topic"}</span><select value={topic.id} onChange={event => setTopicId(event.target.value)}>{vocabulary.map(item => <option value={item.id} key={item.id}>{item.title} · {item.words.length}</option>)}</select></label>
      <p className={styles.smallNote} lang="en">{topic.goal}</p>
    </section>
    <WordGames key={`${level}:${topic.id}`} locale={locale} level={level} userId={userId} seed={`${date}:${level}:${topic.id}`} words={topic.words} sentences={topic.words.map(item => item.example)} />
  </div>;
}
