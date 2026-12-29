"use client";

import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { useMemo, useState } from "react";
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
import WordGames from "./WordGames";
import { KELIME_MOTORU_MODULE, idiomExample, idiomQuestions, idiomUsed, setQuestions, withReviewTests, type KelimeMotoruLesson, type PracticeIdiom } from "@/lib/daily-practice/kelime-motoru/practice";
import { ENRICHMENT_MODULES } from "@/lib/daily-practice/word-power/modules";

const isAnswers = (value: unknown): value is number[] => Array.isArray(value) && value.length <= 60 && value.every(item => Number.isInteger(item) && item >= 0 && item < 4);

export default function LessonPractice({ kind, level, locale, userId, initialLesson }: {
  kind: "grammar" | "vocabulary"; level: PracticeLevel; locale: string; userId: string; initialLesson?: string;
}) {
  const tr = locale === "tr";
  const library = usePracticeLibrary();
  const lessons = useMemo<(GrammarLesson | VocabularyLesson | KelimeMotoruLesson)[]>(() => kind === "vocabulary" ? withReviewTests(library.vocabulary) : library.grammar, [kind, library]);
  const lesson = lessons.find(item => item.id === initialLesson);
  const scope = `netfener:practice:v1:${userId}:${kind}:${level}`;
  const completed = useQuizCompletions(scope, lessons);
  const base = `/ingilizce-pratik/${kind}?level=${level}`;
  if (lesson) {
    const flow = neighbours(lessons, lesson.id, id => `${base}&lesson=${id}`);
    const done = completed.includes(lesson.id);
    const km = kind === "vocabulary" && (lesson as KelimeMotoruLesson).module === KELIME_MOTORU_MODULE;
    // Phrasal verbs, idioms and Word power topics get the same games as Kelime Motoru sets.
    const games = km || (kind === "vocabulary" && ENRICHMENT_MODULES.includes((lesson as KelimeMotoruLesson).module ?? ""));
    const test = km && (lesson as KelimeMotoruLesson).review;
    const steps = test ? [{ id: "step-test", label: tr ? "Genel test" : "Review test", done }] : [
      { id: "step-learn", label: kind === "grammar" ? (tr ? "Öğren" : "Learn") : (tr ? "Kelimeleri incele" : "Study the words") },
      { id: "step-practise", label: tr ? "Alıştırma yap" : "Practise", done },
      ...(games ? [{ id: "step-games", label: tr ? "Oyunlar" : "Games" }] : []),
      ...(km && (lesson as KelimeMotoruLesson).idioms?.length ? [{ id: "step-idioms", label: tr ? "Deyimler" : "Idioms" }] : []),
      { id: "step-use", label: tr ? "Kendin kullan" : "Use it" },
    ];
    return <div className={styles.stack}>
      <Link className={styles.backButton} href={base}><ChevronLeft size={17} />{tr ? "Derslere dön" : "All lessons"}</Link>
      <LessonSteps locale={locale} position={flow.position} total={flow.total} steps={steps} />
      {kind === "grammar" ? <GrammarDetail key={lesson.id} lesson={lesson as GrammarLesson} number={`${level}-${flow.position}`} locale={locale} level={level} userId={userId} />
        : test ? <ReviewTestDetail key={lesson.id} lesson={lesson as KelimeMotoruLesson} locale={locale} level={level} userId={userId} base={base} nextHref={flow.next?.href ?? base} />
        : <VocabularyDetail key={lesson.id} lesson={lesson as KelimeMotoruLesson} locale={locale} level={level} userId={userId} levelIdioms={km ? lessons.flatMap(item => (item as KelimeMotoruLesson).review ? [] : (item as KelimeMotoruLesson).idioms ?? []) : []} />}
      <PracticeGuide skill={kind} level={level} locale={locale} />
      <LessonPager locale={locale} previous={flow.previous} next={flow.next} listHref={base} />
    </div>;
  }
  return <div className={styles.stack}><LessonCatalog locale={locale} completed={completed} href={id => `${base}&lesson=${id}`} items={lessons.map(item => ({
    id: item.id, title: item.title, description: item.goal, canDo: item.canDo, module: item.module,
    mode: item.mode || "production", detail: "questions" in item && item.questions ? `${item.questions.length} ${tr ? "soru" : "questions"}${(item as KelimeMotoruLesson).review ? (tr ? " · genel test" : " · review test") : ""}` : `${"words" in item ? item.words.length : 0} ${tr ? "kelime ve ifade" : "words & expressions"}${(item as KelimeMotoruLesson).idioms?.length ? ` · ${(item as KelimeMotoruLesson).idioms!.length} ${tr ? "deyim" : "idioms"}` : ""}`,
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

function VocabularyDetail({ lesson, locale, level, userId, levelIdioms }: { lesson: KelimeMotoruLesson; locale: string; level: PracticeLevel; userId: string; levelIdioms: PracticeIdiom[] }) {
  const tr = locale === "tr";
  const km = lesson.module === KELIME_MOTORU_MODULE;
  const rich = km || ENRICHMENT_MODULES.includes(lesson.module ?? "");
  const [flipped, setFlipped] = useState<Set<number>>(() => new Set());
  const allFlipped = flipped.size === lesson.words.length;
  const flip = (index: number) => setFlipped(current => { const next = new Set(current); if (next.has(index)) next.delete(index); else next.add(index); return next; });
  const questions = useMemo(() => rich ? setQuestions(lesson.words, lesson.id) : vocabularyQuestions(lesson), [rich, lesson]);
  const idioms = lesson.idioms ?? [];
  let step = 2;
  return <div className={styles.stack}>
    <StepMarker id="step-learn" number={1} title={tr ? "Kelimeleri incele" : "Study the words"} hint={tr ? "Önce kelimeye bak, anlamını tahmin et, sonra kartı çevir." : "Look at each word, guess its meaning, then flip the card."} />
    <section className={styles.panel}>
      <div className={styles.sectionHeading}><p className={styles.kicker}>{level} · {lesson.module || (tr ? "Kelime bilgisi" : "Vocabulary")}</p><button className={styles.secondary} onClick={() => setFlipped(allFlipped ? new Set() : new Set(lesson.words.map((_, index) => index)))}>{allFlipped ? (tr ? "Hepsini ön yüze çevir" : "Turn all back") : (tr ? "Hepsini çevir" : "Flip all")}</button></div>
      <h2 className={styles.storyTitle} lang="en">{lesson.title}</h2><Focus lesson={lesson} locale={locale} />
      <div className={styles.flashcardGrid}>{lesson.words.map((word, index) => <FlipWordCard key={`${lesson.id}:${word.word}:${index}`} item={word} level={level} locale={locale} flipped={flipped.has(index)} onFlip={() => flip(index)} />)}</div>
    </section>
    <StepMarker id="step-practise" number={step++} title={tr ? "Alıştırma yap" : "Practise"} hint={rich ? (tr ? "İngilizce anlam ve boşluk doldurma soruları: her kelime için bir soru." : "Meaning and gap-fill questions in English: one for every word.") : (tr ? "Her tanım için doğru kelimeyi seç." : "Choose the right word for each meaning.")} />
    <QuizPractice kind="vocabulary" id={lesson.id} level={level} locale={locale} userId={userId} questions={questions} nextHref={rich ? "#step-games" : "#step-use"} nextLabel={rich ? (tr ? "Oyunlara geç" : "Go to the games") : (tr ? "3. adıma geç: Kendin kullan" : "Go to step 3: Use it")} />
    {rich && <>
      <StepMarker id="step-games" number={step++} title={tr ? "Oyunlarla pekiştir" : "Play with the words"} hint={tr ? "Bu konunun kelimeleriyle altı oyun: kelime avı, cümle kurma, hafıza, harf karıştırma, boşluk doldurma ve balon patlatma." : "Six games with these words: word search, sentence builder, memory, unscramble, fill the gap and balloon pop."} />
      <WordGames key={`games:${lesson.id}`} locale={locale} level={level} userId={userId} seed={lesson.id} words={lesson.words} sentences={lesson.words.map(item => item.example)} />
    </>}
    {km && idioms.length > 0 && <IdiomStep lesson={lesson} idioms={idioms} pool={levelIdioms} number={step++} locale={locale} level={level} userId={userId} />}
    <StepMarker id="step-use" number={step} title={tr ? "Kendin kullan" : "Use it yourself"} hint={tr ? "Kelimeleri kendi mesajında kullan." : "Use the new words in a message of your own."} />
    <TransferTask key={lesson.id} locale={locale} canDo={lesson.canDo || lesson.goal} task={lesson.task || `Write a short exchange or message using at least three expressions from this topic. ${lesson.goal}`} storageKey={`netfener:practice:v1:${userId}:transfer:vocabulary:${level}:${lesson.id}`} />
  </div>;
}

function IdiomStep({ lesson, idioms, pool, number, locale, level, userId }: { lesson: KelimeMotoruLesson; idioms: PracticeIdiom[]; pool: PracticeIdiom[]; number: number; locale: string; level: PracticeLevel; userId: string }) {
  const tr = locale === "tr";
  const [flipped, setFlipped] = useState<Set<number>>(() => new Set());
  const flip = (index: number) => setFlipped(current => { const next = new Set(current); if (next.has(index)) next.delete(index); else next.add(index); return next; });
  const questions = useMemo(() => idiomQuestions(idioms, lesson.id, pool.length >= 4 ? pool : idioms), [idioms, lesson.id, pool]);
  return <>
    <StepMarker id="step-idioms" number={number} title={tr ? "Deyimler ve kalıp ifadeler" : "Idioms and fixed expressions"} hint={tr ? "Bu konuyla ilgili deyimleri çevir, örnek cümleleri dinle, sonra kendini dene." : "Flip the idioms for this topic, listen to the examples, then test yourself."} />
    <section className={styles.panel}>
      <p className={styles.kicker}>{level} · {tr ? "Deyimler" : "Idioms"}</p>
      <div className={styles.flashcardGrid}>{idioms.map((idiom, index) => <FlipWordCard key={`${lesson.id}:idiom:${index}`} item={{ word: idiom.idiom, meaning: idiom.meaning, meaningTr: idiom.meaningTr, example: idiomExample(idiom.example), translation: idiom.translation, pos: "idiom" }} highlightText={idiomUsed(idiom)} level={level} locale={locale} flipped={flipped.has(index)} onFlip={() => flip(index)} />)}</div>
    </section>
    {questions.length > 0 && <QuizPractice kind="vocabulary-idioms" id={lesson.id} level={level} locale={locale} userId={userId} questions={questions} title={tr ? "Deyim alıştırması" : "Idiom practice"} nextHref="#step-use" nextLabel={tr ? "Son adıma geç: Kendin kullan" : "Go to the last step: Use it"} />}
  </>;
}

function ReviewTestDetail({ lesson, locale, level, userId, base, nextHref }: { lesson: KelimeMotoruLesson; locale: string; level: PracticeLevel; userId: string; base: string; nextHref: string }) {
  const tr = locale === "tr";
  const review = lesson.review!;
  const questions = lesson.questions ?? [];
  return <div className={styles.stack}>
    <StepMarker id="step-test" number={1} title={tr ? `Genel test: Set ${review.from}–${review.to}` : `Review test: sets ${review.from}–${review.to}`} hint={tr ? `Son üç setin kelimeleri ve deyimleri: ${questions.length} karışık soru.` : `Words and idioms from the last three sets: ${questions.length} mixed questions.`} />
    <section className={styles.panel}>
      <p className={styles.kicker}>{level} · {lesson.module}</p>
      <h2 className={styles.storyTitle} lang="en">{lesson.title}</h2>
      <Focus lesson={lesson} locale={locale} />
      <p className={styles.rule}>{tr ? "Bu test şu setleri kapsar. Emin olmadığın bir set varsa önce onu tekrar et:" : "This test covers these sets. Revise any set you are unsure about first:"}</p>
      <ul className={styles.reviewSets}>{review.sets.map(set => <li key={set.id}><Link href={`${base}&lesson=${set.id}`} lang="en">{set.title}</Link></li>)}</ul>
    </section>
    <QuizPractice kind="vocabulary" id={lesson.id} level={level} locale={locale} userId={userId} questions={questions} title={tr ? "Genel test" : "Review test"} nextHref={nextHref} nextLabel={tr ? "Sonraki derse geç" : "Go to the next lesson"} />
  </div>;
}
