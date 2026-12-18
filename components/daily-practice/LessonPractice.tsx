"use client";

import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { useState } from "react";
import type { PracticeLevel, PracticeQuestion } from "@/lib/daily-practice/content";
import type { GrammarLesson, VocabularyLesson } from "@/lib/daily-practice/curriculum";
import { vocabularyQuestions } from "@/lib/daily-practice/vocabulary-quiz";
import { usePracticeLibrary } from "./PracticeLibraryProvider";
import { communicationModes } from "@/lib/daily-practice/cefr";
import StoryQuiz from "./StoryQuiz";
import LessonCatalog, { useQuizCompletions } from "./LessonCatalog";
import TransferTask from "./TransferTask";
import PracticeGuide from "./PracticeGuide";
import GrammarVisual from "./GrammarVisual";
import FormGuide from "./FormGuide";
import GrammarChart from "./GrammarChart";
import ZoomBox from "./ZoomBox";
import { LessonPager, LessonSteps, StepMarker, neighbours } from "./LessonFlow";
import { useSavedPractice } from "./useSavedPractice";
import styles from "./daily-practice.module.css";
import FlipWordCard from "./FlipWordCard";

const isAnswers = (value: unknown): value is number[] => Array.isArray(value) && value.length <= 50 && value.every(item => Number.isInteger(item) && item >= 0 && item < 4);

export default function LessonPractice({ kind, level, locale, userId, initialLesson }: {
  kind: "grammar" | "vocabulary"; level: PracticeLevel; locale: string; userId: string; initialLesson?: string;
}) {
  const tr = locale === "tr";
  const library = usePracticeLibrary();
  const lessons = library[kind];
  const lesson = lessons.find(item => item.id === initialLesson);
  const scope = `netfener:practice:v1:${userId}:${kind}:${level}`;
  const completed = useQuizCompletions(scope, lessons);
  const base = `/ingilizce-pratik/${kind}?level=${level}`;
  if (lesson) {
    const flow = neighbours<GrammarLesson | VocabularyLesson>(lessons, lesson.id, id => `${base}&lesson=${id}`);
    const done = completed.includes(lesson.id);
    return <div className={styles.stack}>
      <Link className={styles.backButton} href={base}><ChevronLeft size={17} />{tr ? "Derslere dön" : "All lessons"}</Link>
      <LessonSteps locale={locale} position={flow.position} total={flow.total} steps={[
        { id: "step-learn", label: kind === "grammar" ? (tr ? "Öğren" : "Learn") : (tr ? "Kelimeleri incele" : "Study the words") },
        { id: "step-practise", label: tr ? "Alıştırma yap" : "Practise", done },
        { id: "step-use", label: tr ? "Kendin kullan" : "Use it" },
      ]} />
      {kind === "grammar" ? <GrammarDetail key={lesson.id} lesson={lesson as GrammarLesson} number={`${level}-${flow.position}`} locale={locale} level={level} userId={userId} /> : <VocabularyDetail key={lesson.id} lesson={lesson as VocabularyLesson} locale={locale} level={level} userId={userId} />}
      <PracticeGuide skill={kind} level={level} locale={locale} />
      <LessonPager locale={locale} previous={flow.previous} next={flow.next} listHref={base} />
    </div>;
  }
  return <div className={styles.stack}><LessonCatalog locale={locale} completed={completed} href={id => `${base}&lesson=${id}`} items={lessons.map(item => ({
    id: item.id, title: item.title, description: item.goal, canDo: item.canDo, module: item.module,
    mode: item.mode || "production", detail: kind === "grammar" ? `${(item as GrammarLesson).questions.length} ${tr ? "soru" : "questions"}` : `${(item as VocabularyLesson).words.length} ${tr ? "kelime ve ifade" : "words & expressions"}`,
  }))} /><PracticeGuide skill={kind} level={level} locale={locale} /></div>;
}

export function QuizPractice({ kind, id, level, userId, locale, questions, title, nextHref, nextLabel }: {
  kind: string; id: string; level: PracticeLevel; userId: string; locale: string; questions: PracticeQuestion[]; title?: string; nextHref?: string; nextLabel?: string;
}) {
  const { value, save, ready, storageError } = useSavedPractice(`netfener:practice:v1:${userId}:${kind}:${level}:${id}`, [] as number[], isAnswers);
  const answers = value.length <= questions.length ? value : [];
  const label = title || (kind === "grammar" ? (locale === "tr" ? "Dil bilgisi alıştırması" : "Grammar practice") : (locale === "tr" ? "Kelime alıştırması" : "Vocabulary practice"));
  return <div className={styles.stack}>
    {ready ? <StoryQuiz title={label} questions={questions} answers={answers} onAnswer={save} onReset={() => save([])} locale={locale} nextHref={nextHref || `/ingilizce-pratik/speaking?level=${level}`} nextLabel={nextLabel} /> : <p role="status">{locale === "tr" ? "Alıştırma yükleniyor…" : "Loading your practice…"}</p>}
    {storageError && <p className={styles.smallNote}>{locale === "tr" ? "Bu tarayıcı ilerlemeyi kaydedemedi. Bu oturumda çalışmaya devam edebilirsin." : "This browser could not save progress. You can keep practising in this session."}</p>}
  </div>;
}

function Focus({ lesson, locale }: { lesson: GrammarLesson | VocabularyLesson; locale: string }) {
  const tr = locale === "tr";
  return <div className={styles.lessonFocus}><span>{lesson.mode ? communicationModes[lesson.mode][tr ? "tr" : "en"] : (tr ? "Öğrenme hedefin" : "Your learning goal")}</span><p lang="en">{lesson.canDo || lesson.goal}</p></div>;
}

function GrammarDetail({ lesson, number, locale, level, userId }: { lesson: GrammarLesson; number: string; locale: string; level: PracticeLevel; userId: string }) {
  const tr = locale === "tr";
  return <div className={styles.stack}>
    <StepMarker id="step-learn" number={1} title={tr ? "Kuralı öğren" : "Learn the pattern"} hint={tr ? "Tabloyu soldan sağa oku: örnek, sonra açıklama." : "Read the chart left to right: the example, then the note beside it."} />
    <section className={styles.panel}>
      <p className={styles.kicker}>{level} · {lesson.module || (tr ? "Dil bilgisi" : "Grammar")}</p>
      <h2 className={styles.storyTitle} lang="en">{lesson.title}</h2><Focus lesson={lesson} locale={locale} />
      {lesson.chart && <p className={styles.rule} lang="en">{lesson.rule}</p>}
      <ZoomBox label={tr ? "tablo" : "the chart"} locale={locale}><GrammarChart lesson={lesson} number={number} locale={locale} /></ZoomBox>
      <GrammarVisual id={lesson.id} locale={locale} />
      <FormGuide key={lesson.id} guide={lesson.guide} locale={locale} />
      <div className={styles.tip}><strong>{tr ? "Küçük bir ipucu" : "A small thing to remember"}</strong><p lang="en">{lesson.mistake}</p></div>
    </section>
    <StepMarker id="step-practise" number={2} title={tr ? "Alıştırma yap" : "Practise"} hint={tr ? "Her soruyu yanıtla ve açıklamayı oku." : "Answer each question, then read why the answer is right."} />
    <section className={styles.practiceDirections} aria-label={tr ? "Alıştırma yönergesi" : "Practice directions"}>
      <p><span>{tr ? "Alıştırma" : "Practice"} {number}</span> <b lang="en">{lesson.title}</b></p>
      <p><i>{tr ? "Yönerge:" : "Directions:"}</i> <span lang="en">{lesson.directions || "Choose the best answer to complete each sentence. Check the explanation after each answer."}</span></p>
    </section>
    <QuizPractice kind="grammar" id={lesson.id} level={level} locale={locale} userId={userId} questions={lesson.questions} nextHref="#step-use" nextLabel={tr ? "3. adıma geç: Kendin kullan" : "Go to step 3: Use it"} />
    <StepMarker id="step-use" number={3} title={tr ? "Kendin kullan" : "Use it yourself"} hint={tr ? "Kalıbı kendi hayatınla ilgili cümlelerde dene." : "Try the pattern in sentences about your own life."} />
    <TransferTask key={lesson.id} locale={locale} canDo={lesson.canDo || lesson.goal} task={lesson.task || `Use the examples as a guide. Write three original sentences about your own life, then turn one into a question for a partner. ${lesson.goal}`} storageKey={`netfener:practice:v1:${userId}:transfer:grammar:${level}:${lesson.id}`} />
  </div>;
}

function VocabularyDetail({ lesson, locale, level, userId }: { lesson: VocabularyLesson; locale: string; level: PracticeLevel; userId: string }) {
  const tr = locale === "tr";
  const [flipped, setFlipped] = useState<Set<number>>(() => new Set());
  const allFlipped = flipped.size === lesson.words.length;
  const flip = (index: number) => setFlipped(current => { const next = new Set(current); if (next.has(index)) next.delete(index); else next.add(index); return next; });
  return <div className={styles.stack}>
    <StepMarker id="step-learn" number={1} title={tr ? "Kelimeleri incele" : "Study the words"} hint={tr ? "Önce kelimeye bak, anlamını tahmin et, sonra kartı çevir." : "Look at each word, guess its meaning, then flip the card."} />
    <section className={styles.panel}>
      <div className={styles.sectionHeading}><p className={styles.kicker}>{level} · {lesson.module || (tr ? "Kelime bilgisi" : "Vocabulary")}</p><button className={styles.secondary} onClick={() => setFlipped(allFlipped ? new Set() : new Set(lesson.words.map((_, index) => index)))}>{allFlipped ? (tr ? "Hepsini ön yüze çevir" : "Turn all back") : (tr ? "Hepsini çevir" : "Flip all")}</button></div>
      <h2 className={styles.storyTitle} lang="en">{lesson.title}</h2><Focus lesson={lesson} locale={locale} />
      <div className={styles.flashcardGrid}>{lesson.words.map((word, index) => <FlipWordCard key={`${lesson.id}:${word.word}:${index}`} item={word} level={level} locale={locale} flipped={flipped.has(index)} onFlip={() => flip(index)} />)}</div>
    </section>
    <StepMarker id="step-practise" number={2} title={tr ? "Alıştırma yap" : "Practise"} hint={tr ? "Her tanım için doğru kelimeyi seç." : "Choose the right word for each meaning."} />
    <QuizPractice kind="vocabulary" id={lesson.id} level={level} locale={locale} userId={userId} questions={vocabularyQuestions(lesson)} nextHref="#step-use" nextLabel={tr ? "3. adıma geç: Kendin kullan" : "Go to step 3: Use it"} />
    <StepMarker id="step-use" number={3} title={tr ? "Kendin kullan" : "Use it yourself"} hint={tr ? "Kelimeleri kendi mesajında kullan." : "Use the new words in a message of your own."} />
    <TransferTask key={lesson.id} locale={locale} canDo={lesson.canDo || lesson.goal} task={lesson.task || `Write a short exchange or message using at least three expressions from this topic. ${lesson.goal}`} storageKey={`netfener:practice:v1:${userId}:transfer:vocabulary:${level}:${lesson.id}`} />
  </div>;
}
