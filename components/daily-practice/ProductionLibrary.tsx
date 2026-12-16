"use client";

import Link from "next/link";
import { ChevronLeft, Mic, Square, Trash2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { PracticeLevel } from "@/lib/daily-practice/content";

import { usePracticeLibrary } from "./PracticeLibraryProvider";
import { communicationModes } from "@/lib/daily-practice/cefr";
import type { SpeakingTask, WritingTask } from "@/lib/daily-practice/learning-types";
import LessonCatalog from "./LessonCatalog";
import PracticeGuide from "./PracticeGuide";
import { LessonPager, LessonSteps, neighbours } from "./LessonFlow";
import { useSavedPractice } from "./useSavedPractice";
import styles from "./daily-practice.module.css";

type Props = { level: PracticeLevel; locale: string; userId: string; initialLesson?: string };
const isDraft = (value: unknown): value is string => typeof value === "string" && value.length <= 12000;

export default function ProductionLibrary({ kind, level, locale, userId, initialLesson }: Props & { kind: "writing" | "speaking" }) {
  const tr = locale === "tr";
  const library = usePracticeLibrary();
  const lessons = library[kind];
  const selected = lessons.find(item => item.id === initialLesson);
  const base = `/ingilizce-pratik/${kind}?level=${level}`;
  if (selected) {
    const flow = neighbours<WritingTask | SpeakingTask>(lessons, selected.id, id => `${base}&lesson=${id}`);
    return <div className={styles.stack}>
      <Link className={styles.backButton} href={base}><ChevronLeft size={17} />{tr ? "Görevlere dön" : "All tasks"}</Link>
      <LessonSteps locale={locale} position={flow.position} total={flow.total} steps={[
        { id: "step-task", label: tr ? "Görevi oku" : "Read the task" },
        { id: "step-do", label: kind === "writing" ? (tr ? "Yaz" : "Write") : (tr ? "Hazırlan ve konuş" : "Prepare and speak") },
        { id: "step-review", label: tr ? "Gözden geçir" : "Review" },
      ]} />
      {kind === "writing" ? <WritingWorkspace key={selected.id} lesson={selected as WritingTask} level={level} locale={locale} userId={userId} /> : <SpeakingWorkspace key={selected.id} lesson={selected as SpeakingTask} level={level} locale={locale} userId={userId} />}
      <LessonPager locale={locale} previous={flow.previous} next={flow.next} listHref={base} />
    </div>;
  }
  return <div className={styles.stack}>
    <PracticeGuide skill={kind} level={level} locale={locale} />
    <LessonCatalog locale={locale} href={id => `${base}&lesson=${id}`} items={lessons.map(item => ({
      id: item.id, title: item.title, description: item.task, canDo: item.canDo, module: item.module, mode: item.mode,
      detail: kind === "writing" ? `${(item as WritingTask).minWords}–${(item as WritingTask).maxWords} ${tr ? "kelime" : "words"}` : `${(item as SpeakingTask).targetSeconds} ${tr ? "saniye" : "seconds"}`,
    }))} />
  </div>;
}

function WritingWorkspace({ lesson, level, locale, userId }: Props & { lesson: WritingTask }) {
  const tr = locale === "tr";
  // The starter task retains the original draft key for existing learners.
  const key = `netfener:practice:v1:${userId}:writing:${level}${lesson.id === "starter" ? "" : `:${lesson.id}`}`;
  const { value, save, ready, storageError } = useSavedPractice(key, "", isDraft);
  const count = value.trim() ? value.trim().split(/\s+/).length : 0;
  return <div className={styles.readingLayout}>
    <div className={styles.stack}>
      <section className={styles.panel} id="step-task">
        <p className={styles.kicker}>{level} · {lesson.module}</p><h2 className={styles.storyTitle} lang="en">{lesson.title}</h2>
        <div className={styles.lessonFocus}><span>{communicationModes[lesson.mode][tr ? "tr" : "en"]}</span><p lang="en">{lesson.canDo}</p></div>
        <p className={styles.rule} lang="en">{lesson.prompt}</p>
      </section>
      <PracticeGuide skill="writing" level={level} locale={locale} />
      <section className={styles.panel} id="step-do">
        <label htmlFor="practice-writing" className={styles.writingLabel}>{tr ? "Senin metnin" : "Your response"}<span>{tr ? `Önerilen uzunluk: ${lesson.minWords}–${lesson.maxWords} kelime` : `Suggested length: ${lesson.minWords}–${lesson.maxWords} words`}</span></label>
        <textarea id="practice-writing" lang="en" disabled={!ready} value={value} maxLength={12000} onChange={event => save(event.target.value)} placeholder={tr ? "Buraya İngilizce yaz…" : "Write in English here…"} className={styles.writingArea} />
        <div className={styles.quizFooter}><p aria-live="polite">{count} {tr ? "kelime" : count === 1 ? "word" : "words"}</p><span className={styles.smallNote}>{!ready ? (tr ? "Yükleniyor…" : "Loading…") : storageError ? (tr ? "Bu oturumda tutuluyor" : "Kept in this session") : (tr ? "Bu tarayıcıda otomatik kaydediliyor" : "Autosaved in this browser")}</span></div>
        <details className={styles.modelAnswer}><summary>{tr ? "Olası bir yanıtı incele" : "Explore one possible response"}</summary><p lang="en">{lesson.model}</p></details>
      </section>
    </div>
    <ReviewChecklist locale={locale} points={lesson.checklist} task={lesson.task} />
  </div>;
}

function SpeakingWorkspace({ lesson, level, locale, userId }: Props & { lesson: SpeakingTask }) {
  const tr = locale === "tr";
  const { value, save, ready, storageError } = useSavedPractice(`netfener:practice:v1:${userId}:speaking-notes:${level}:${lesson.id}`, "", isDraft);
  return <div className={styles.readingLayout}>
    <div className={styles.stack}>
      <section className={styles.panel} id="step-task">
        <p className={styles.kicker}>{level} · {lesson.module}</p><h2 className={styles.storyTitle} lang="en">{lesson.title}</h2>
        <div className={styles.lessonFocus}><span>{communicationModes[lesson.mode][tr ? "tr" : "en"]}</span><p lang="en">{lesson.canDo}</p></div>
        <p className={styles.rule} lang="en">{lesson.scenario}</p><div className={styles.tip}><strong>{tr ? "Konuşma görevin" : "Your speaking task"}</strong><p lang="en">{lesson.prompt}</p></div>
      </section>
      <PracticeGuide skill="speaking" level={level} locale={locale} />
      <section className={styles.panel} id="step-do">
        <h3 className={styles.subheading}>{tr ? "Hazırlan" : "Prepare your ideas"}</h3><ol className={styles.preparationList} lang="en">{lesson.preparation.map(point => <li key={point}>{point}</li>)}</ol>
        <label htmlFor="speaking-notes" className={styles.writingLabel}>{tr ? "Kısa notların" : "Brief planning notes"}</label><textarea id="speaking-notes" lang="en" className={styles.transferArea} disabled={!ready} value={value} maxLength={12000} onChange={event => save(event.target.value)} placeholder={tr ? "Anahtar kelimeler ve fikirler…" : "Key words and ideas…"} />
        <p className={styles.smallNote}>{storageError ? (tr ? "Notlar bu oturumda tutuluyor." : "Notes are kept in this session.") : (tr ? "Notların bu tarayıcıda otomatik kaydedilir." : "Notes are autosaved in this browser.")}</p>
        <AudioResponseRecorder key={lesson.id} locale={locale} targetSeconds={lesson.targetSeconds} />
        <h3 className={styles.subheading}>{tr ? "Yararlı yazılı örnekler" : "Useful written expressions"}</h3>
        <p className={styles.smallNote}>{tr ? "Bu yazılı örneklerle farklı ifadeleri incele ve kendi mesajına uyarla." : "Explore the phrasing in these written examples and adapt it to your own message."}</p>
        <ul className={styles.preparationList} lang="en">{lesson.models.map(model => <li key={model}>{model}</li>)}</ul>
      </section>
      <div className={styles.tip}><strong>{tr ? "Sesine odaklan" : "Focus on your voice"}</strong><p lang="en">{lesson.pronunciation}</p><p>{tr ? "Bir partnerle rol değiştirerek tekrar dene veya bir sonraki dersinde öğretmeninden geri bildirim iste." : "Try again with a partner and swap roles, or ask your teacher for feedback in your next lesson."}</p></div>
    </div>
    <ReviewChecklist locale={locale} points={lesson.checklist} task={lesson.task} />
  </div>;
}

function ReviewChecklist({ locale, points, task }: { locale: string; points: string[]; task: string }) {
  const tr = locale === "tr";
  return <aside className={styles.vocabulary} id="step-review"><h2>{tr ? "Yanıtını gözden geçir" : "Reflect on your response"}</h2><p>{tr ? "Önce mesajının amacına, sonra kullandığın dile bak." : "Start with what your message achieves, then look at the language you used."}</p><div className={styles.checklist}>{points.map(point => <label key={point}><input type="checkbox" /><span lang="en">{point}</span></label>)}</div><h3 className={styles.subheading}>{tr ? "Bir adım daha" : "Take it further"}</h3><p lang="en">{task}</p><p className={styles.smallNote}>{tr ? "Bu öz değerlendirmeyi ve yanıtını öğretmeninle paylaşarak ilerlemeni birlikte gözden geçirebilirsin." : "Bring your response and this self-review to your teacher to discuss your next steps."}</p></aside>;
}

function AudioResponseRecorder({ locale, targetSeconds }: { locale: string; targetSeconds: number }) {
  const tr = locale === "tr";
  const [phase, setPhase] = useState<"idle" | "requesting" | "recording">("idle");
  const [seconds, setSeconds] = useState(0);
  const [recording, setRecording] = useState<string | null>(null);
  const [error, setError] = useState("");
  const media = useRef<MediaRecorder | null>(null);
  const player = useRef<HTMLAudioElement>(null);
  const input = useRef<MediaStream | null>(null);
  const url = useRef<string | null>(null);
  const mounted = useRef(true);
  const busy = useRef(false);
  const generation = useRef(0);
  const limit = Math.min(300, Math.max(60, targetSeconds + 60));
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const deadline = useRef<ReturnType<typeof setTimeout> | null>(null);
  function clearTimers() { if (timer.current) clearInterval(timer.current); if (deadline.current) clearTimeout(deadline.current); timer.current = null; deadline.current = null; }
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false; generation.current += 1;
      if (timer.current) clearInterval(timer.current); if (deadline.current) clearTimeout(deadline.current);
      if (media.current) { media.current.onstop = null; media.current.ondataavailable = null; media.current.onerror = null; if (media.current.state !== "inactive") media.current.stop(); }
      input.current?.getTracks().forEach(track => track.stop());
      if (url.current) URL.revokeObjectURL(url.current);
    };
  }, []);
  function finish() { if (media.current?.state === "recording") media.current.stop(); }
  function cancel() { generation.current += 1; busy.current = false; setPhase("idle"); }
  async function start() {
    if (busy.current) return;
    setError("");
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") { setError(tr ? "Bu tarayıcı mikrofon kaydını desteklemiyor. Görevi sesli tamamlayıp öz değerlendirmeyi kullanabilirsin." : "This browser cannot record audio. You can still complete the task aloud and use the self-review."); return; }
    busy.current = true; const attempt = ++generation.current;
    player.current?.pause(); setPhase("requesting");
    let stream: MediaStream | null = null;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (!mounted.current || attempt !== generation.current) { stream.getTracks().forEach(track => track.stop()); return; }
      const recorder = new MediaRecorder(stream); const chunks: BlobPart[] = [];
      input.current = stream; media.current = recorder;
      recorder.ondataavailable = event => { if (event.data.size) chunks.push(event.data); };
      recorder.onstop = () => {
        clearTimers(); stream?.getTracks().forEach(track => track.stop());
        if (!mounted.current || attempt !== generation.current) return;
        input.current = null; media.current = null; busy.current = false; setPhase("idle");
        if (!chunks.length) { setError(tr ? "Ses kaydedilemedi. Mikrofonunu kontrol edip tekrar dene." : "No audio was captured. Check your microphone and try again."); return; }
        if (url.current) URL.revokeObjectURL(url.current);
        url.current = URL.createObjectURL(new Blob(chunks, { type: recorder.mimeType || "audio/webm" })); setRecording(url.current);
      };
      recorder.onerror = () => { clearTimers(); stream?.getTracks().forEach(track => track.stop()); recorder.onstop = null; if (recorder.state !== "inactive") recorder.stop(); if (!mounted.current || attempt !== generation.current) return; input.current = null; media.current = null; busy.current = false; setPhase("idle"); setError(tr ? "Kayıt durdu. Tekrar deneyebilirsin." : "Recording stopped unexpectedly. You can try again."); };
      recorder.start(); setSeconds(0); setPhase("recording");
      timer.current = setInterval(() => setSeconds(value => value + 1), 1000);
      deadline.current = setTimeout(() => { if (recorder.state === "recording") recorder.stop(); }, limit * 1000);
    } catch {
      stream?.getTracks().forEach(track => track.stop());
      if (!mounted.current || attempt !== generation.current) return;
      busy.current = false; setPhase("idle"); setError(tr ? "Mikrofona erişilemedi. Tarayıcı izinlerini kontrol et veya kayıt olmadan sesli pratik yap." : "The microphone could not start. Check browser permissions, or practise aloud without recording.");
    }
  }
  function clear() { player.current?.pause(); if (url.current) URL.revokeObjectURL(url.current); url.current = null; setRecording(null); }
  return <section className={styles.responseRecorder} aria-label={tr ? "Konuşma yanıtın" : "Your spoken response"}>
    <h3><Mic size={19} />{tr ? "Yanıtını kaydet" : "Record your response"}</h3><p>{tr ? `Yaklaşık ${targetSeconds} saniye konuşmayı dene. Kayıt ${limit} saniyede otomatik durur.` : `Aim for about ${targetSeconds} seconds. Recording stops automatically after ${limit} seconds.`}</p>
    <div className={styles.actions}>{phase === "requesting" ? <button className={styles.secondary} onClick={cancel}>{tr ? "Mikrofon bekleniyor · İptal" : "Waiting for microphone · Cancel"}</button> : phase === "recording" ? <button className={styles.primary} onClick={finish}><Square size={16} />{tr ? "Durdur" : "Stop"} · {seconds}s</button> : <button className={styles.primary} onClick={() => void start()}><Mic size={17} />{recording ? (tr ? "Yeniden kaydet" : "Record again") : (tr ? "Kayda başla" : "Start recording")}</button>}{recording && <button className={styles.secondary} disabled={phase !== "idle"} onClick={clear}><Trash2 size={16} />{tr ? "Kaydı sil" : "Delete recording"}</button>}</div>
    {phase === "recording" && <p role="status">{tr ? "Mikrofon açık. Konuşma görevini şimdi tamamla." : "Microphone is on. Complete your speaking task now."}</p>}
    {error && <p role="alert" className={styles.error}>{error}</p>}
    {recording && <audio controls ref={player} src={recording} aria-label={tr ? "Konuşma yanıtını dinle" : "Play your spoken response"} onPlay={event => { if (busy.current) event.currentTarget.pause(); }} className={styles.responseAudio} />}
    <p className={styles.smallNote}>{tr ? "Kayıt yalnızca bu sayfa açıkken cihazında kalır ve yüklenmez. Notların bu tarayıcıda saklanır." : "Your recording stays on your device while this page is open and is never uploaded. Your notes are saved separately in this browser."}</p>
  </section>;
}
