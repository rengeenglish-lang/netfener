"use client";

import Link from "next/link";
import { BookOpen, ChevronLeft } from "lucide-react";
import type { PracticeLevel } from "@/lib/daily-practice/content";
import type { ReceptiveLesson } from "@/lib/daily-practice/learning-types";
import { usePracticeLibrary } from "./PracticeLibraryProvider";
import LessonCatalog, { useQuizCompletions } from "./LessonCatalog";
import { QuizPractice } from "./LessonPractice";
import PracticeGuide from "./PracticeGuide";
import TransferTask from "./TransferTask";
import { LessonPager, LessonSteps, StepMarker, neighbours } from "./LessonFlow";
import { readingExtras } from "@/lib/daily-practice/reading-extras";
import PictureSlides from "./PictureSlides";
import DiscussionCards from "./DiscussionCards";
import AnnotatedText from "./AnnotatedText";
import styles from "./daily-practice.module.css";
import { ListenButton, VoiceRateToggle } from "./speech";

export default function ReceptiveLibrary({ level, locale, userId, initialLesson }: {
  level: PracticeLevel; locale: string; userId: string; initialLesson?: string;
}) {
  const tr = locale === "tr";
  const { reading: lessons } = usePracticeLibrary();
  const selected = lessons.find(item => item.id === initialLesson);
  const base = `/ingilizce-pratik/reading?level=${level}`;
  const completed = useQuizCompletions(`netfener:practice:v1:${userId}:reading:${level}`, lessons);
  if (selected) {
    const flow = neighbours(lessons, selected.id, id => `${base}&lesson=${id}`);
    return <div className={styles.stack}>
      <Link className={styles.backButton} href={base}><ChevronLeft size={17} />{tr ? "Derslere dön" : "All lessons"}</Link>
      <LessonSteps locale={locale} position={flow.position} total={flow.total} steps={[
        { id: "step-read", label: tr ? "Oku" : "Read" },
        { id: "step-check", label: tr ? "Anladığını kontrol et" : "Check understanding", done: completed.includes(selected.id) },
        ...(readingExtras[selected.id] ? [{ id: "step-talk", label: tr ? "Konuş" : "Talk about it" }] : []),
        { id: "step-use", label: tr ? "Aktar" : "Pass it on" },
      ]} />
      <ReadingDetail key={selected.id} lesson={selected} level={level} locale={locale} userId={userId} />
      <PracticeGuide skill="reading" level={level} locale={locale} />
      <LessonPager locale={locale} previous={flow.previous} next={flow.next} listHref={base} />
    </div>;
  }
  return <div className={styles.stack}>
    <LessonCatalog locale={locale} completed={completed} href={id => `${base}&lesson=${id}`} items={lessons.map(item => ({ id: item.id, title: item.title, description: item.context, canDo: item.canDo, module: item.module, mode: item.mode, detail: `${item.genre} · ${item.questions.length} ${tr ? "soru" : "questions"}` }))} />
    <PracticeGuide skill="reading" level={level} locale={locale} />
    <div className={styles.tip}><strong>{tr ? "Günlük rutinin de burada" : "Keep your daily ritual, too"}</strong><p>{tr ? "Her gün seçilen hikâyeyi okuyabilir ve üç adımlı pratiği tamamlayabilirsin." : "Read the daily story and follow its three-step practice routine."}</p><Link className={styles.secondary} href={`/ingilizce-pratik/archive?level=${level}`}>{tr ? "Günlük hikâyeleri aç" : "Explore daily stories"}</Link></div>
  </div>;
}

function ReadingDetail({ lesson, level, locale, userId }: { lesson: ReceptiveLesson; level: PracticeLevel; locale: string; userId: string }) {
  const tr = locale === "tr";
  const extras = readingExtras[lesson.id];
  const parts = lesson.paragraphs.length;
  const slides = extras ? [
    { picture: extras.cover, kicker: `${level} · ${lesson.genre}`, headline: lesson.title, body: <p>{lesson.context}</p> },
    ...lesson.paragraphs.map((paragraph, index) => ({
      picture: extras.slides[index]?.picture ?? "📖", kicker: `${tr ? "Bölüm" : "Part"} ${index + 1} / ${parts}`,
      headline: extras.slides[index]?.headline ?? lesson.title, body: <p>{paragraph}</p>,
    })),
    { picture: "💬🤔🗣️", kicker: tr ? "Sıra sende" : "Your turn", headline: tr ? "Hadi konuşalım" : "Let's talk about it",
      body: <ul>{extras.discussion.slice(0, 2).map(question => <li key={question}>{question}</li>)}</ul> },
  ] : [];
  return <div className={styles.stack}>
    <StepMarker id="step-read" number={1} title={tr ? "Oku" : "Read"} hint={tr ? "Önce ipucunu oku, sonra metni bir kez baştan sona oku." : "Read the tip first, then read the whole text once without stopping."} />
    <section className={styles.panel}>
      <p className={styles.kicker}><BookOpen size={17} />{level} · {lesson.genre}</p>
      <h2 className={styles.storyTitle} lang="en">{lesson.title}</h2>
      <div className={styles.lessonFocus}><span>{tr ? "Öğrenme hedefin" : "Your learning goal"}</span><p lang="en">{lesson.canDo}</p></div>
      <p className={styles.rule} lang="en">{lesson.context}</p>
      <div className={styles.tip}><strong>{tr ? "Okumadan önce" : "Before you read"}</strong><p lang="en">{lesson.strategy}</p></div>
      {extras && <><h3 className={styles.formGuideTitle}>🎞️ {tr ? "Slaytlarla oku" : "Read it as picture slides"}</h3>
        <PictureSlides key={lesson.id} slides={slides} label={tr ? "Okuma slaytları" : "Reading slides"} locale={locale} />
        <h3 className={styles.formGuideTitle}>📄 {tr ? "Metnin tamamı" : "The whole text"}</h3></>}
      <div className="mb-3 flex flex-wrap items-center gap-2"><ListenButton text={[lesson.title, ...lesson.paragraphs]} locale={locale} label={tr ? "Metni dinle" : "Listen to the text"} /><VoiceRateToggle locale={locale} /></div>
      <AnnotatedText className={styles.transcript} paragraphs={lesson.paragraphs} locale={locale} storageKey={`netfener:practice:v1:${userId}:notes:reading:${level}:${lesson.id}`} />
      <details className={styles.modelAnswer}><summary>{tr ? "Yararlı kelimeler" : "Useful language"}</summary><div className={styles.flashcardGrid}>{lesson.vocabulary.map(item => <article className={styles.flashcard} key={item.word} lang="en"><h3 className="flex items-center justify-between gap-2">{item.word}<ListenButton compact text={[item.word, item.example]} locale={locale} /></h3><p>{item.meaning}</p><blockquote>{item.example}</blockquote></article>)}</div></details>
    </section>
    <StepMarker id="step-check" number={2} title={tr ? "Anladığını kontrol et" : "Check your understanding"} hint={tr ? "Soruları yanıtlarken cevabı metinde bul." : "For each question, find the answer in the text before you choose."} />
    <QuizPractice key={lesson.id} kind="reading" id={lesson.id} level={level} locale={locale} userId={userId} questions={lesson.questions} title={tr ? "Okuduğunu anla" : "Reading check"} nextHref={extras ? "#step-talk" : "#step-use"} nextLabel={extras ? (tr ? "3. adıma geç: Konuş" : "Go to step 3: Talk about it") : (tr ? "3. adıma geç: Aktar" : "Go to step 3: Pass it on")} />
    {extras && <><StepMarker id="step-talk" number={3} title={tr ? "Konuş" : "Talk about it"} hint={tr ? "Metin hakkındaki fikirlerini paylaş." : "Share your ideas about the text."} />
      <DiscussionCards key={`talk:${lesson.id}`} questions={extras.discussion} locale={locale} /></>}
    <StepMarker id="step-use" number={extras ? 4 : 3} title={tr ? "Aktar" : "Pass it on"} hint={tr ? "Okuduklarını başka birine kendi sözlerinle anlat." : "Tell someone else what you read, in your own words."} />
    <TransferTask key={`mediation:${lesson.id}`} locale={locale} task={lesson.mediationTask} canDo={lesson.task} storageKey={`netfener:practice:v1:${userId}:mediation:reading:${level}:${lesson.id}`} />
  </div>;
}
