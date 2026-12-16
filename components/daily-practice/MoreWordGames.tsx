"use client";

import { Check, RotateCcw, Sparkles } from "lucide-react";
import { useMemo, useState } from "react";
import type { PracticeVocabulary } from "@/lib/daily-practice/content";
import { createGapQuestions, createMemoryDeck, getLetterWords, maskWord, scrambleWord } from "@/lib/daily-practice/games";

type GameProps = { locale: string; seed: string; words: PracticeVocabulary[] };

const shell = "rounded-2xl border border-slate-200 bg-white p-5 sm:p-7";
const ghostButton = "inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50";

function Header({ kicker, title, score }: { kicker: string; title: string; score: string }) {
  return <div className="flex flex-wrap items-start justify-between gap-4">
    <div><p className="text-sm font-bold text-[color:var(--accent-strong)]">{kicker}</p><h2 className="mt-1 text-2xl font-black tracking-tight text-slate-950">{title}</h2></div>
    <span className="rounded-full bg-[color:var(--accent-soft)] px-3 py-2 text-sm font-bold text-[color:var(--accent-strong)]">{score}</span>
  </div>;
}

function Empty({ tr }: { tr: boolean }) {
  return <p className="mt-6 rounded-xl bg-slate-50 p-4 text-slate-700">{tr ? "Bu konuda bu oyun için yeterli kelime yok. Başka bir konu ya da oyun dene." : "This topic doesn't have enough words for this game. Try another topic or game."}</p>;
}

/* ---------- Memory match: flip two cards, find the word and its meaning ---------- */

export function MemoryMatch({ locale, seed, words }: GameProps) {
  const tr = locale === "tr";
  const [round, setRound] = useState(0);
  const deck = useMemo(() => createMemoryDeck(words, `${seed}:memory:${round}`), [words, seed, round]);
  const [open, setOpen] = useState<string[]>([]);
  const [matched, setMatched] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const pairs = deck.length / 2;
  const done = pairs > 0 && matched.length === pairs;

  function flip(id: string) {
    if (open.length === 2 || open.includes(id)) return;
    const card = deck.find(item => item.id === id)!;
    if (matched.includes(card.pair)) return;
    const next = [...open, id];
    setOpen(next);
    if (next.length < 2) return;
    setMoves(count => count + 1);
    const [a, b] = next.map(cardId => deck.find(item => item.id === cardId)!);
    if (a.pair === b.pair) { setMatched(current => [...current, a.pair]); setOpen([]); }
    else window.setTimeout(() => setOpen([]), 900);
  }
  function restart() { setRound(value => value + 1); setOpen([]); setMatched([]); setMoves(0); }

  return <div className={shell}>
    <Header kicker={tr ? "Kelimeyi anlamıyla eşleştir" : "Match each word with its meaning"} title={tr ? "🃏 Hafıza oyunu" : "🃏 Memory match"} score={`${matched.length} / ${pairs} · ${moves} ${tr ? "hamle" : "moves"}`} />
    <p className="mt-3 text-base leading-7 text-slate-600">{tr ? "İki kart aç. Bir kelime ve onun anlamını bulursan kartlar açık kalır." : "Turn over two cards. If you find a word and its meaning, they stay face up."}</p>
    {pairs < 2 ? <Empty tr={tr} /> : <div className="mt-5 grid grid-cols-3 gap-2.5 sm:grid-cols-4">
      {deck.map(card => {
        const shown = open.includes(card.id) || matched.includes(card.pair);
        const isMatched = matched.includes(card.pair);
        return <button key={card.id} type="button" onClick={() => flip(card.id)} aria-label={shown ? card.face : (tr ? "Kapalı kart" : "Face-down card")}
          className={`flex min-h-24 items-center justify-center rounded-xl border-2 p-2 text-center text-sm font-bold transition [transform-style:preserve-3d] focus-visible:outline-2 focus-visible:outline-[color:var(--accent)] ${isMatched ? "border-emerald-300 bg-emerald-50 text-emerald-900" : shown ? (card.kind === "word" ? "border-[color:var(--border-strong)] bg-[color:var(--accent-soft)] text-[color:var(--foreground)]" : "border-amber-300 bg-amber-50 text-amber-950") : "border-[color:var(--accent)] bg-[color:var(--accent)] text-[color:var(--on-accent)] hover:-translate-y-0.5 hover:shadow-lg"}`}
          lang={shown ? "en" : undefined}>
          {shown ? <span className={card.kind === "word" ? "text-base" : "text-xs font-semibold leading-snug"}>{card.face}</span> : <span className="text-2xl" aria-hidden>❓</span>}
        </button>;
      })}
    </div>}
    <p className="mt-4 min-h-6 text-sm font-bold text-emerald-700" role="status" aria-live="polite">{done ? (tr ? `Hepsini ${moves} hamlede buldun! 🎉` : `You matched them all in ${moves} moves! 🎉`) : ""}</p>
    <button type="button" onClick={restart} className={ghostButton}><RotateCcw size={17} aria-hidden="true" />{tr ? "Yeni kartlar" : "New cards"}</button>
  </div>;
}

/* ---------- Unscramble: tap the letters in the right order ---------- */

export function Unscramble({ locale, seed, words }: GameProps) {
  const tr = locale === "tr";
  const list = useMemo(() => getLetterWords(words), [words]);
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<number[]>([]);
  const [solved, setSolved] = useState(0);
  const [hint, setHint] = useState(false);
  const target = list[index % Math.max(list.length, 1)];
  const tiles = useMemo(() => target ? scrambleWord(target.word, `${seed}:scramble:${index}`) : [], [target, seed, index]);
  const answer = picked.map(i => tiles[i]).join("");
  const full = target && picked.length === tiles.length;
  const right = full && answer === target.word;

  function pick(i: number) {
    if (picked.includes(i) || right) return;
    const next = [...picked, i];
    setPicked(next);
    if (next.length === tiles.length && next.map(n => tiles[n]).join("") === target.word) setSolved(count => count + 1);
  }
  function next() { setIndex(value => value + 1); setPicked([]); setHint(false); }

  return <div className={shell}>
    <Header kicker={tr ? "Harfleri doğru sıraya koy" : "Put the letters in order"} title={tr ? "🔤 Harf karıştırma" : "🔤 Unscramble"} score={`${solved} ${tr ? "çözüldü" : "solved"}`} />
    {!target ? <Empty tr={tr} /> : <>
      <p className="mt-3 text-base leading-7 text-slate-600"><b>{tr ? "İpucu" : "Clue"}:</b> <span lang="en">{target.meaning}</span></p>
      <div className={`mt-5 flex min-h-16 flex-wrap justify-center gap-2 rounded-xl border-2 border-dashed p-3 ${right ? "border-emerald-300 bg-emerald-50" : full ? "border-amber-300 bg-amber-50" : "border-[color:var(--border)] bg-[color:var(--accent-soft)]"}`} aria-label={tr ? "Cevabın" : "Your answer"}>
        {tiles.map((_, slot) => <span key={slot} className="grid h-11 w-10 place-items-center rounded-lg bg-white text-lg font-black text-[color:var(--foreground)] shadow-sm">{answer[slot] ?? ""}</span>)}
      </div>
      <div className="mt-4 flex flex-wrap justify-center gap-2">
        {tiles.map((letter, i) => <button key={i} type="button" disabled={picked.includes(i)} onClick={() => pick(i)}
          className="grid h-12 w-11 place-items-center rounded-xl border-2 border-[color:var(--border)] bg-white text-lg font-black text-slate-800 shadow-sm transition hover:-translate-y-0.5 hover:border-[color:var(--accent)] disabled:translate-y-0 disabled:border-slate-100 disabled:bg-slate-100 disabled:text-slate-300 disabled:shadow-none">{letter}</button>)}
      </div>
      <p className="mt-4 min-h-6 text-center text-sm font-bold" role="status" aria-live="polite">
        {right ? <span className="text-emerald-700">{tr ? "Doğru!" : "Correct!"} 🎉</span> : full ? <span className="text-amber-800">{tr ? "Henüz değil — geri al ve tekrar dene." : "Not yet — undo and try again."}</span> : hint ? <span className="text-[color:var(--accent-strong)]">{tr ? "İlk harf" : "First letter"}: {target.word[0]}</span> : ""}
      </p>
      <div className="mt-2 flex flex-wrap justify-center gap-3">
        <button type="button" onClick={() => setPicked(current => current.slice(0, -1))} disabled={!picked.length || right} className={`${ghostButton} disabled:opacity-40`}>↩ {tr ? "Geri al" : "Undo"}</button>
        <button type="button" onClick={() => setHint(true)} className={ghostButton}>💡 {tr ? "İpucu" : "Hint"}</button>
        <button type="button" onClick={next} className="inline-flex items-center gap-2 rounded-xl bg-[color:var(--accent)] px-4 py-2.5 text-sm font-bold text-[color:var(--on-accent)] hover:bg-[color:var(--accent-strong)]"><Sparkles size={17} aria-hidden="true" />{right ? (tr ? "Sonraki kelime" : "Next word") : (tr ? "Atla" : "Skip")}</button>
      </div>
    </>}
  </div>;
}

/* ---------- Fill the gap: choose the missing word in a real example ---------- */

export function FillTheGap({ locale, seed, words }: GameProps) {
  const tr = locale === "tr";
  const [round, setRound] = useState(0);
  const questions = useMemo(() => createGapQuestions(words, `${seed}:gap:${round}`), [words, seed, round]);
  const [index, setIndex] = useState(0);
  const [choice, setChoice] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const question = questions[index];
  const finished = questions.length > 0 && index >= questions.length;

  function choose(option: string) {
    if (choice) return;
    setChoice(option);
    if (option === question.answer) setScore(value => value + 1);
  }
  function next() { setIndex(value => value + 1); setChoice(null); }
  function restart() { setRound(value => value + 1); setIndex(0); setChoice(null); setScore(0); }

  return <div className={shell}>
    <Header kicker={tr ? "Eksik kelimeyi seç" : "Choose the missing word"} title={tr ? "🧩 Boşluğu doldur" : "🧩 Fill the gap"} score={`${score} / ${questions.length}`} />
    {questions.length === 0 ? <Empty tr={tr} /> : finished ? <div className="mt-6 rounded-xl bg-emerald-50 p-5 text-center">
      <p className="text-3xl" aria-hidden>🏆</p>
      <p className="mt-2 font-bold text-emerald-800">{tr ? `${questions.length} sorudan ${score} doğru!` : `You got ${score} out of ${questions.length}!`}</p>
      <button type="button" onClick={restart} className={`${ghostButton} mt-4 bg-white`}><RotateCcw size={17} aria-hidden="true" />{tr ? "Tekrar oyna" : "Play again"}</button>
    </div> : <>
      <p className="mt-5 text-sm font-bold text-slate-500">{tr ? "Soru" : "Question"} {index + 1} / {questions.length}</p>
      <p className="mt-2 rounded-xl bg-[color:var(--accent-soft)] p-4 text-lg leading-8 text-slate-900" lang="en">
        {question.before}<span className={`mx-1 inline-block min-w-20 rounded-md border-b-4 px-2 text-center font-black ${choice ? (choice === question.answer ? "border-emerald-500 text-emerald-800" : "border-rose-500 text-rose-700") : "border-[color:var(--border-strong)] text-transparent"}`}>{choice ? question.answer : "____"}</span>{question.after}
      </p>
      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        {question.options.map(option => {
          const state = !choice ? "" : option === question.answer ? "border-emerald-400 bg-emerald-50 text-emerald-900" : option === choice ? "border-rose-300 bg-rose-50 text-rose-800" : "opacity-50";
          return <button key={option} type="button" onClick={() => choose(option)} disabled={!!choice} lang="en"
            className={`rounded-xl border-2 border-slate-200 bg-white px-4 py-3 text-left font-bold text-slate-800 transition hover:border-[color:var(--border-strong)] ${state}`}>{option}</button>;
        })}
      </div>
      <div className="mt-4 min-h-6 text-sm" role="status" aria-live="polite">{choice && <p className={choice === question.answer ? "font-bold text-emerald-700" : "font-bold text-rose-700"}>
        {choice === question.answer ? (tr ? "Doğru!" : "Correct!") : (tr ? `Doğrusu: ${question.answer}` : `The answer is ${question.answer}.`)} <span className="font-medium text-slate-600" lang="en">({question.meaning})</span>
      </p>}</div>
      {choice && <button type="button" onClick={next} className="mt-3 inline-flex items-center gap-2 rounded-xl bg-[color:var(--accent)] px-4 py-2.5 text-sm font-bold text-[color:var(--on-accent)] hover:bg-[color:var(--accent-strong)]"><Check size={17} aria-hidden="true" />{tr ? "Sonraki" : "Next"}</button>}
    </>}
  </div>;
}

/* ---------- Balloon pop: guess the letters before the balloons pop ---------- */

const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
const LIVES = 6;

export function BalloonPop({ locale, seed, words }: GameProps) {
  const tr = locale === "tr";
  const list = useMemo(() => getLetterWords(words), [words]);
  const order = useMemo(() => list.map((_, i) => i).sort((a, b) => ((a * 7 + seed.length) % 11) - ((b * 7 + seed.length) % 11)), [list, seed]);
  const [index, setIndex] = useState(0);
  const [guessed, setGuessed] = useState<string[]>([]);
  const [wins, setWins] = useState(0);
  const target = list.length ? list[order[index % order.length]] : undefined;
  const guessedSet = useMemo(() => new Set(guessed), [guessed]);
  const masked = target ? maskWord(target.word, guessedSet) : [];
  const misses = target ? guessed.filter(letter => !target.word.includes(letter)).length : 0;
  const won = !!target && !masked.includes("_");
  const lost = misses >= LIVES;

  function guess(letter: string) {
    if (!target || won || lost || guessedSet.has(letter)) return;
    const next = [...guessed, letter];
    setGuessed(next);
    if (maskWord(target.word, new Set(next)).every(char => char !== "_")) setWins(value => value + 1);
  }
  function next() { setIndex(value => value + 1); setGuessed([]); }

  return <div className={shell}>
    <Header kicker={tr ? "Harfleri tahmin et" : "Guess the letters"} title={tr ? "🎈 Balon patlatma" : "🎈 Balloon pop"} score={`${wins} ${tr ? "kelime" : "words"}`} />
    {!target ? <Empty tr={tr} /> : <>
      <p className="mt-3 text-base leading-7 text-slate-600"><b>{tr ? "İpucu" : "Clue"}:</b> <span lang="en">{target.meaning}</span></p>
      <div className="mt-4 flex justify-center gap-1.5 text-3xl" aria-label={tr ? `${LIVES - misses} balon kaldı` : `${LIVES - misses} balloons left`}>
        {Array.from({ length: LIVES }, (_, i) => <span key={i} aria-hidden className={`transition ${i < LIVES - misses ? "" : "scale-75 opacity-30 grayscale"}`}>{i < LIVES - misses ? "🎈" : "💥"}</span>)}
      </div>
      <div className="mt-5 flex flex-wrap justify-center gap-1.5" aria-label={tr ? "Kelime" : "The word"}>
        {masked.map((char, i) => <span key={i} className={`grid h-12 w-10 place-items-center rounded-lg border-b-4 text-2xl font-black ${lost && char === "_" ? "border-rose-400 text-rose-600" : "border-[color:var(--border-strong)] text-[color:var(--foreground)]"}`}>{lost && char === "_" ? target.word[i] : char === "_" ? "" : char}</span>)}
      </div>
      <p className="mt-4 min-h-6 text-center text-sm font-bold" role="status" aria-live="polite">
        {won ? <span className="text-emerald-700">{tr ? "Buldun! 🎉" : "You got it! 🎉"}</span> : lost ? <span className="text-rose-700">{tr ? `Tüm balonlar patladı. Kelime: ${target.word}` : `All the balloons popped. The word was ${target.word}.`}</span> : ""}
      </p>
      <div className="mx-auto mt-3 grid max-w-xl grid-cols-7 gap-1.5 sm:grid-cols-9">
        {ALPHABET.map(letter => {
          const used = guessedSet.has(letter);
          const good = used && target.word.includes(letter);
          return <button key={letter} type="button" onClick={() => guess(letter)} disabled={used || won || lost}
            className={`h-10 rounded-lg border text-sm font-black transition ${good ? "border-emerald-300 bg-emerald-100 text-emerald-900" : used ? "border-slate-100 bg-slate-100 text-slate-300" : "border-slate-200 bg-white text-slate-800 hover:border-[color:var(--border-strong)] hover:bg-[color:var(--accent-soft)]"} disabled:cursor-default`}>{letter}</button>;
        })}
      </div>
      <div className="mt-5 flex justify-center"><button type="button" onClick={next} className="inline-flex items-center gap-2 rounded-xl bg-[color:var(--accent)] px-4 py-2.5 text-sm font-bold text-[color:var(--on-accent)] hover:bg-[color:var(--accent-strong)]"><Sparkles size={17} aria-hidden="true" />{won || lost ? (tr ? "Sonraki kelime" : "Next word") : (tr ? "Atla" : "Skip")}</button></div>
    </>}
  </div>;
}
