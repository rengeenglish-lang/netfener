"use client";

import { Check, CircleHelp, Gamepad2, RotateCcw, Search, Sparkles } from "lucide-react";
import { useMemo, useState } from "react";
import type { PracticeLevel, PracticeVocabulary } from "@/lib/daily-practice/content";
import { createSentenceTokens, createWordSearch, findWordFromSelection, isSentenceCorrect } from "@/lib/daily-practice/games";
import { BalloonPop, FillTheGap, MemoryMatch, Unscramble } from "./MoreWordGames";

type GameId = "search" | "sentences" | "memory" | "unscramble" | "gap" | "balloon";
const GAMES: { id: GameId; icon: string; en: string; tr: string }[] = [
  { id: "search", icon: "search", en: "Word search", tr: "Kelime avı" },
  { id: "sentences", icon: "pad", en: "Sentence builder", tr: "Cümle kur" },
  { id: "memory", icon: "🃏", en: "Memory match", tr: "Hafıza oyunu" },
  { id: "unscramble", icon: "🔤", en: "Unscramble", tr: "Harf karıştırma" },
  { id: "gap", icon: "🧩", en: "Fill the gap", tr: "Boşluğu doldur" },
  { id: "balloon", icon: "🎈", en: "Balloon pop", tr: "Balon patlatma" },
];

type Props = { locale: string; level: PracticeLevel; seed: string; words: PracticeVocabulary[]; sentences: string[]; userId: string };

export function WordGames({ locale, level, seed, words, sentences, userId }: Props) {
  const [game, setGame] = useState<GameId>("search");
  const tr = locale === "tr";
  const identity = `${userId}:${level}:${seed}`;

  return <section className="space-y-5" aria-label={tr ? "Kelime oyunları" : "Word games"}>
    <div className="flex flex-wrap gap-2" aria-label={tr ? "Oyun seç" : "Choose a game"}>
      {GAMES.map(item => <button key={item.id} type="button" aria-pressed={game === item.id} onClick={() => setGame(item.id)}
        className={`inline-flex items-center gap-2 rounded-xl border px-4 py-3 text-sm font-bold transition ${game === item.id ? "border-[color:var(--accent)] bg-[color:var(--accent)] text-[color:var(--on-accent)]" : "border-slate-200 bg-white text-slate-700 hover:-translate-y-0.5 hover:bg-slate-50"}`}>
        {item.icon === "search" ? <Search size={18} aria-hidden="true"/> : item.icon === "pad" ? <Gamepad2 size={18} aria-hidden="true"/> : <span aria-hidden="true">{item.icon}</span>}{tr ? item.tr : item.en}
      </button>)}
    </div>
    <div hidden={game !== "search"}><WordSearch key={`search:${identity}`} locale={locale} seed={seed} words={words}/></div>
    <div hidden={game !== "sentences"}><SentenceBuilder key={`sentences:${identity}`} locale={locale} seed={seed} sentences={sentences}/></div>
    {game === "memory" && <MemoryMatch key={`memory:${identity}`} locale={locale} seed={seed} words={words}/>}
    {game === "unscramble" && <Unscramble key={`unscramble:${identity}`} locale={locale} seed={seed} words={words}/>}
    {game === "gap" && <FillTheGap key={`gap:${identity}`} locale={locale} seed={seed} words={words}/>}
    {game === "balloon" && <BalloonPop key={`balloon:${identity}`} locale={locale} seed={seed} words={words}/>}
  </section>;
}

function WordSearch({ locale, seed, words }: Pick<Props, "locale" | "seed" | "words">) {
  const tr = locale === "tr";
  const [round, setRound] = useState(0);
  // Rotate the candidates so every expression in a topic gets a turn, not only the first five.
  const puzzle = useMemo(() => {
    const offset = words.length ? round % words.length : 0;
    return createWordSearch([...words.slice(offset), ...words.slice(0, offset)], `${seed}:${round}`);
  }, [words, seed, round]);
  const [start, setStart] = useState<number | null>(null);
  const [found, setFound] = useState<Record<string, number[]>>({});
  const [feedback, setFeedback] = useState("");
  const [hints, setHints] = useState(false);
  const foundCells = new Set(Object.values(found).flat());
  const count = Object.keys(found).length;
  const complete = puzzle.words.length > 0 && count === puzzle.words.length;

  function selectCell(cell: number) {
    if (start === null) {
      setStart(cell);
      setFeedback(tr ? "İlk harf seçildi. Şimdi kelimenin son harfini seç." : "First letter selected. Now choose the last letter of the word.");
      return;
    }
    if (start === cell) {
      setStart(null);
      setFeedback(tr ? "Seçim temizlendi." : "Selection cleared.");
      return;
    }
    const match = findWordFromSelection(puzzle, start, cell);
    setStart(null);
    if (!match) {
      setFeedback(tr ? "Bu seçim listedeki bir kelime değil. Düz bir çizgideki ilk ve son harfi dene." : "That selection is not a target word. Try its first and last letter in a straight line.");
      return;
    }
    if (found[match.word.word]) {
      setFeedback(tr ? `${match.word.word} zaten bulundu.` : `${match.word.word} has already been found.`);
      return;
    }
    setFound((current) => ({ ...current, [match.word.word]: match.path }));
    setFeedback(tr ? `${match.word.word} bulundu!` : `${match.word.word} found!`);
  }

  function reset() {
    setRound((current) => current + 1);
    setStart(null);
    setFound({});
    setFeedback(tr ? "Yeni bulmaca hazır." : "A new puzzle is ready.");
  }

  return <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7">
    <div className="flex flex-wrap items-start justify-between gap-4"><div><p className="text-sm font-bold text-[color:var(--accent-strong)]">{tr ? "Kelimeleri keşfet" : "Spot the vocabulary"}</p><h2 className="mt-1 text-2xl font-black tracking-tight text-slate-950">{tr ? "Kelime avı" : "Word search"}</h2></div><span className={`rounded-full px-3 py-2 text-sm font-bold ${complete ? "bg-emerald-100 text-emerald-800" : "bg-[color:var(--accent-soft)] text-[color:var(--accent-strong)]"}`}>{count} / {puzzle.words.length} {tr ? "bulundu" : "found"}</span></div>
    <p id="wordsearch-instructions" className="mt-3 max-w-2xl text-base leading-7 text-slate-600">{tr ? "Bir kelimenin ilk harfine, sonra son harfine dokun. Kelimeler yatay, dikey veya çapraz olabilir; iki yönde de okunabilir. Klavyede Tab ve Enter kullan." : "Select the first letter of a word, then its last letter. Words run horizontally, vertically or diagonally, in either direction. Use Tab and Enter with a keyboard."}</p>
    {puzzle.words.length === 0 ? <p className="mt-6 rounded-xl bg-slate-50 p-4 text-slate-700">{tr ? "Bu derste kelime avına uygun kelime yok. Cümle kurma oyununu deneyebilirsin." : "This lesson has no words suitable for the grid. Try the sentence builder instead."}</p> : <div className="mt-6 grid gap-7 xl:grid-cols-[minmax(0,1fr)_minmax(210px,.65fr)]">
      <div className="min-w-0"><div className="mx-auto grid w-full max-w-[480px] gap-0.5 rounded-xl bg-slate-100 p-1 sm:gap-1 sm:p-2" style={{ gridTemplateColumns: `repeat(${puzzle.size}, minmax(0, 1fr))` }} aria-label={tr ? "Kelime avı harf tablosu" : "Word search letter board"} aria-describedby="wordsearch-instructions">
        {puzzle.cells.map((letter, index) => <button key={index} type="button" onClick={() => selectCell(index)} aria-pressed={start === index} aria-label={`${tr ? "Satır" : "Row"} ${Math.floor(index / puzzle.size) + 1}, ${tr ? "sütun" : "column"} ${index % puzzle.size + 1}: ${letter}${foundCells.has(index) ? (tr ? ", bulundu" : ", found") : ""}`} className={`aspect-square min-w-0 rounded-[4px] text-xs font-black transition focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--accent)] sm:text-sm ${start === index ? "bg-[color:var(--accent)] text-[color:var(--on-accent)] ring-2 ring-[color:var(--accent)]" : foundCells.has(index) ? "bg-emerald-200 text-emerald-950" : "bg-white text-slate-800 hover:bg-[color:color-mix(in_srgb,var(--accent)_18%,var(--surface))]"}`}>{letter}</button>)}
      </div><p className={`mt-4 min-h-12 text-sm font-medium ${complete ? "text-emerald-700" : "text-slate-600"}`} role="status" aria-live="polite">{complete ? (tr ? "Tüm kelimeleri buldun. Harika!" : "You found every word. Well done!") : feedback || (tr ? "Başlamak için bir harf seç." : "Choose a letter to begin.")}</p></div>
      <div><h3 className="font-bold text-slate-900">{tr ? "Bulunacak kelimeler" : "Words to find"}</h3><ul className="mt-3 space-y-3">{puzzle.words.map((target) => <li key={target.word} className={`rounded-xl border p-3 ${found[target.word] ? "border-emerald-200 bg-emerald-50" : "border-slate-200 bg-slate-50"}`}><div className="flex items-center justify-between gap-2"><span className={`text-sm font-black tracking-wider ${found[target.word] ? "text-emerald-800" : "text-slate-800"}`}>{target.word}</span>{found[target.word] ? <Check size={17} className="text-emerald-700" aria-label={tr ? "Bulundu" : "Found"}/> : null}</div>{target.source.toUpperCase() !== target.word ? <p className="mt-1 text-sm text-slate-500">{target.source}</p> : null}<p className="mt-1 text-sm leading-6 text-slate-600">{target.meaning}</p>{hints && !found[target.word] ? <p className="mt-2 text-sm font-bold text-[color:var(--accent-strong)]">{tr ? "Başlangıç" : "Starts at"}: {tr ? "satır" : "row"} {Math.floor(target.path[0] / puzzle.size) + 1}, {tr ? "sütun" : "column"} {target.path[0] % puzzle.size + 1}</p> : null}</li>)}</ul>
      </div>
    </div>}
    <div className="mt-4 flex flex-wrap gap-3"><button type="button" onClick={() => setHints((current) => !current)} aria-pressed={hints} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50"><CircleHelp size={17} aria-hidden="true"/>{hints ? (tr ? "İpuçlarını gizle" : "Hide hints") : (tr ? "İpuçlarını göster" : "Show hints")}</button><button type="button" onClick={reset} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50"><RotateCcw size={17} aria-hidden="true"/>{tr ? "Yeni bulmaca" : "New puzzle"}</button>{start !== null ? <button type="button" onClick={() => { setStart(null); setFeedback(tr ? "Seçim temizlendi." : "Selection cleared."); }} className="rounded-xl px-3 py-2.5 text-sm font-bold text-[color:var(--accent-strong)] hover:bg-[color:var(--accent-soft)]">{tr ? "Seçimi temizle" : "Clear selection"}</button> : null}</div>
  </div>;
}

function SentenceBuilder({ locale, seed, sentences }: Pick<Props, "locale" | "seed" | "sentences">) {
  const tr = locale === "tr";
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<string[]>([]);
  const [checked, setChecked] = useState(false);
  const [hint, setHint] = useState(false);
  const [solved, setSolved] = useState<number[]>([]);
  const sentence = sentences[index] ?? "";
  const tokens = useMemo(() => createSentenceTokens(sentence, `${seed}:sentence:${index}`), [sentence, seed, index]);
  const selectedTokens = selected.map((id) => tokens.find((token) => token.id === id)!);
  const correct = checked && isSentenceCorrect(sentence, selectedTokens.map((token) => token.text));

  function reset() { setSelected([]); setChecked(false); setHint(false); }
  function check() {
    setChecked(true);
    if (isSentenceCorrect(sentence, selectedTokens.map((token) => token.text))) setSolved((current) => current.includes(index) ? current : [...current, index]);
  }
  function next() { setIndex((current) => (current + 1) % sentences.length); reset(); }

  return <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7">
    <div className="flex flex-wrap items-start justify-between gap-4"><div><p className="text-sm font-bold text-[color:var(--accent-strong)]">{tr ? "Kelimeleri sıraya koy" : "Put the words in order"}</p><h2 className="mt-1 text-2xl font-black tracking-tight text-slate-950">{tr ? "Cümle kur" : "Sentence builder"}</h2></div><span className="rounded-full bg-[color:var(--accent-soft)] px-3 py-2 text-sm font-bold text-[color:var(--accent-strong)]">{solved.length} / {sentences.length} {tr ? "tamamlandı" : "solved"}</span></div>
    <p className="mt-3 text-base leading-7 text-slate-600">{tr ? "Doğru bir İngilizce cümle kurmak için kelimeleri sırayla seç. Cümlendeki bir kelimeyi çıkarmak için ona tekrar dokun. Noktalama işaretleri kelimelerle birlikte hareket eder." : "Choose the words in order to build a natural English sentence. Select a word in your answer to remove it. Punctuation stays attached to its word."}</p>
    {sentences.length === 0 ? <p className="mt-6 rounded-xl bg-slate-50 p-4 text-slate-700">{tr ? "Bu ders için cümle bulunmuyor." : "There are no sentences for this lesson."}</p> : <>
      <p className="mt-5 text-sm font-bold text-slate-500">{tr ? "Cümle" : "Sentence"} {index + 1} / {sentences.length}</p>
      <div className={`mt-3 min-h-28 rounded-xl border-2 border-dashed p-4 ${correct ? "border-emerald-300 bg-emerald-50" : "border-[color:var(--border)] bg-[color:var(--accent-soft)]"}`} aria-label={tr ? "Cümlen" : "Your sentence"}>{selectedTokens.length ? <ol className="flex list-none flex-wrap gap-2">{selectedTokens.map((token, position) => <li key={token.id}><button type="button" onClick={() => { setSelected((current) => current.filter((id) => id !== token.id)); setChecked(false); }} aria-label={tr ? `${position + 1}. kelimeyi çıkar: ${token.text}` : `Remove word ${position + 1}: ${token.text}`} className="rounded-lg border border-[color:var(--border)] bg-white px-3 py-2 font-semibold text-[color:var(--foreground)] shadow-sm hover:bg-[color:color-mix(in_srgb,var(--accent)_18%,var(--surface))] focus-visible:outline-2 focus-visible:outline-[color:var(--accent)]">{token.text}</button></li>)}</ol> : <p className="pt-4 text-sm text-slate-500">{tr ? "Seçtiğin kelimeler burada görünecek." : "Your chosen words will appear here."}</p>}</div>
      <div className="mt-5 flex min-h-14 flex-wrap gap-2" aria-label={tr ? "Kullanılabilir kelimeler" : "Available words"}>{tokens.map((token) => <button key={token.id} type="button" disabled={selected.includes(token.id)} onClick={() => { setSelected((current) => [...current, token.id]); setChecked(false); }} className="rounded-lg border border-slate-200 bg-white px-3 py-2 font-semibold text-slate-800 shadow-sm hover:border-[color:var(--border-strong)] hover:bg-[color:var(--accent-soft)] focus-visible:outline-2 focus-visible:outline-[color:var(--accent)] disabled:border-slate-100 disabled:bg-slate-100 disabled:text-slate-300 disabled:shadow-none">{token.text}</button>)}</div>
      <div className="mt-5 min-h-12" role="status" aria-live="polite">{checked ? <p className={`rounded-xl p-3 text-sm font-bold ${correct ? "bg-emerald-50 text-emerald-800" : "bg-amber-50 text-amber-900"}`}>{correct ? (tr ? "Doğru! Cümlen hazır." : "Correct! You built the sentence.") : (tr ? "Henüz doğru değil. Sırayı, büyük harfi ve noktalama işaretlerini kontrol et." : "Not quite yet. Check the order, capital letter and punctuation.")}</p> : null}{hint ? <p className="mt-2 text-sm text-slate-600">{tr ? "İlk kelime" : "First word"}: <b>{sentence.trim().split(/\s+/)[0]}</b></p> : null}</div>
      <div className="mt-3 flex flex-wrap gap-3"><button type="button" disabled={selected.length !== tokens.length} onClick={check} className="inline-flex items-center gap-2 rounded-xl bg-[color:var(--accent)] px-4 py-3 text-sm font-bold text-[color:var(--on-accent)] hover:bg-[color:var(--accent-strong)] disabled:cursor-not-allowed disabled:opacity-40"><Check size={17} aria-hidden="true"/>{tr ? "Cümleyi kontrol et" : "Check sentence"}</button><button type="button" onClick={reset} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-bold text-slate-700 hover:bg-slate-50"><RotateCcw size={17} aria-hidden="true"/>{tr ? "Baştan başla" : "Start again"}</button><button type="button" onClick={() => setHint((current) => !current)} aria-pressed={hint} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-bold text-slate-700 hover:bg-slate-50"><CircleHelp size={17} aria-hidden="true"/>{tr ? "İpucu" : "Hint"}</button><button type="button" onClick={next} className="inline-flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-bold text-[color:var(--accent-strong)] hover:bg-[color:var(--accent-soft)]"><Sparkles size={17} aria-hidden="true"/>{tr ? "Sonraki cümle" : "Next sentence"}</button></div>
      {solved.length === sentences.length ? <p className="mt-5 rounded-xl bg-emerald-50 p-4 font-bold text-emerald-800">{tr ? "Tüm cümleleri tamamladın! İstersen tekrar pratik yapabilirsin." : "You solved every sentence! You can keep practising with another round."}</p> : null}
    </>}
  </div>;
}

export default WordGames;
