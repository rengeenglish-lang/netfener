"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Check, CircleHelp, RotateCcw, Trophy, X } from "lucide-react";
import type { PracticeQuestion } from "@/lib/daily-practice/content";
import styles from "./daily-practice.module.css";

export default function StoryQuiz({ questions, answers, locale, onAnswer, onReset, nextHref, nextLabel, title }: {
  questions: PracticeQuestion[];
  answers: number[];
  locale: string;
  onAnswer: (answers: number[]) => void;
  onReset: () => void;
  nextHref: string;
  nextLabel?: string;
  title?: string;
}) {
  const tr = locale === "tr";
  const [index, setIndex] = useState(Math.min(answers.length, questions.length));
  const heading = useRef<HTMLHeadingElement>(null);
  const previousIndex = useRef(index);
  useEffect(() => {
    if (previousIndex.current !== index) heading.current?.focus();
    previousIndex.current = index;
  }, [index]);
  const correct = answers.reduce((total, answer, i) => total + Number(answer === questions[i]?.answer), 0);
  const finished = index >= questions.length;
  const question = questions[index];
  const answered = index < answers.length;

  if (finished) return <section className={styles.panel} aria-labelledby="quiz-result">
    <div className={styles.result}>
      <span className={styles.resultIcon}><Trophy size={32} aria-hidden="true" /></span>
      <p className={styles.eyebrow}>{tr ? "Pratik tamamlandı" : "Practice complete"}</p>
      <h2 id="quiz-result" ref={heading} tabIndex={-1}>{tr ? "Her cevap bir adım ileri." : "Every answer is a step forward."}</h2>
      <p className={styles.score}>{correct}<span> / {questions.length}</span></p>
      <p>{tr ? "Aşağıdaki açıklamaları incele, ardından cümleleri sesli söyle." : "Review the explanations below, then put the sentences into practice."}</p>
      <div className={styles.actions}><Link className={styles.primary} href={nextHref}>{nextLabel || (tr ? "Konuşma pratiğine geç" : "Continue to speaking")}</Link><button className={styles.secondary} onClick={() => { onReset(); setIndex(0); }}><RotateCcw size={16} />{tr ? "Tekrar dene" : "Try again"}</button></div>
    </div>
    <div className={styles.reviewList}>{questions.map((item, i) => <details key={item.prompt}>
      <summary><span className={answers[i] === item.answer ? styles.correctText : styles.incorrectText}>{answers[i] === item.answer ? <Check size={18} /> : <X size={18} />}</span><span>{i + 1}. {item.prompt}</span></summary>
      <p><strong>{tr ? "Cevabın: " : "Your answer: "}</strong>{item.options[answers[i]]}</p>
      <p><strong>{tr ? "Doğru cevap: " : "Correct answer: "}</strong>{item.options[item.answer]}</p>
      <p>{item.explanation}</p>
    </details>)}</div>
  </section>;

  return <section className={styles.panel} aria-labelledby="quiz-question">
    <div className={styles.sectionHeading}><span className={styles.kicker}><CircleHelp size={17} />{title || (tr ? "Hikâye testi" : "Story quiz")}</span><span className={styles.muted}>{tr ? `${index + 1} / ${questions.length} soru` : `Question ${index + 1} of ${questions.length}`}</span></div>
    <div className={styles.progressTrack} role="progressbar" aria-label={tr ? "Test ilerlemesi" : "Quiz progress"} aria-valuenow={answers.length} aria-valuemin={0} aria-valuemax={questions.length}><span style={{ width: `${answers.length / questions.length * 100}%` }} /></div>
    <h2 id="quiz-question" ref={heading} tabIndex={-1} lang="en" className={styles.question}>{question.prompt}</h2>
    <div className={styles.options} role="group" lang="en" aria-labelledby="quiz-question">{question.options.map((option, optionIndex) => {
      const isSelected = answered && answers[index] === optionIndex;
      const isCorrect = answered && optionIndex === question.answer;
      return <button key={option} type="button" disabled={answered} aria-pressed={isSelected} className={`${styles.option} ${isCorrect ? styles.optionCorrect : isSelected ? styles.optionIncorrect : ""}`} onClick={() => onAnswer([...answers, optionIndex])}>
        <span className={styles.optionLetter}>{String.fromCharCode(65 + optionIndex)}</span><span>{option}</span>{isCorrect ? <Check size={20} aria-label={tr ? "Doğru cevap" : "Correct answer"} /> : isSelected ? <X size={20} aria-label={tr ? "Yanlış cevap" : "Incorrect answer"} /> : null}
      </button>;
    })}</div>
    <div aria-live="polite">{answered && <div className={`${styles.feedback} ${answers[index] === question.answer ? styles.feedbackCorrect : styles.feedbackIncorrect}`}><strong>{answers[index] === question.answer ? (tr ? "Doğru!" : "That's right!") : (tr ? "Birlikte inceleyelim." : "Let's learn from this one.")}</strong><p lang="en">{question.explanation}</p></div>}</div>
    <div className={styles.quizFooter}><p>{tr ? `${correct} doğru cevap` : `${correct} correct ${correct === 1 ? "answer" : "answers"}`}</p><button className={styles.primary} disabled={!answered} onClick={() => setIndex(index + 1)}>{index === questions.length - 1 ? (tr ? "Sonuçları gör" : "See my results") : (tr ? "Sonraki soru" : "Next question")}</button></div>
  </section>;
}
