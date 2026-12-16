"use client";

import { PenLine } from "lucide-react";
import { useSavedPractice } from "./useSavedPractice";
import styles from "./daily-practice.module.css";

const isDraft = (value: unknown): value is string => typeof value === "string" && value.length <= 12000;

export default function TransferTask({ task, canDo, storageKey, locale }: { task: string; canDo: string; storageKey: string; locale: string }) {
  const tr = locale === "tr";
  const { value, save, ready, storageError } = useSavedPractice(storageKey, "", isDraft);
  return <section className={styles.panel} aria-labelledby="transfer-task-title">
    <p className={styles.kicker}><PenLine size={17} />{tr ? "Öğrendiklerini kullan" : "Put it to work"}</p>
    <h2 id="transfer-task-title" className={styles.subheading}>{tr ? "Şimdi sıra sende" : "Now make it your own"}</h2>
    <p className={styles.rule} lang="en">{task}</p>
    <label className={styles.writingLabel} htmlFor="transfer-response">{tr ? "Yanıtın veya konuşma notların" : "Your response or speaking notes"}</label>
    <textarea id="transfer-response" lang="en" value={value} maxLength={12000} disabled={!ready} onChange={event => save(event.target.value)} className={styles.transferArea} placeholder={tr ? "İngilizce pratik yap…" : "Try it in English…"} />
    <p className={styles.smallNote}>{storageError ? (tr ? "Bu oturumda tutuluyor." : "Kept in this session.") : (tr ? "Bu tarayıcıda otomatik kaydedilir." : "Autosaved in this browser.")}</p>
    <div className={styles.tip}><strong>{tr ? "Kendine sor" : "Check your goal"}</strong><p lang="en">{canDo}</p><p>{tr ? "Mesajın amacına ulaşıyor mu? Bir örnek ekle ve bir sonraki dersinde öğretmeninle paylaş." : "Does your response achieve the task? Add a concrete example, then bring it to your next lesson for feedback."}</p></div>
  </section>;
}
