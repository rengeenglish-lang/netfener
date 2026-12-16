"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Mic, Square, Volume2, Turtle, Gauge } from "lucide-react";
import { comparePronunciation, speakable, wordsOf } from "@/lib/daily-practice/pronunciation";

export { comparePronunciation, speakable, wordsOf };

/*
 * Read-aloud and pronunciation check for the practice studio. Both use what the browser already
 * has (speechSynthesis and SpeechRecognition): nothing is uploaded by us, there is no API key, and
 * when a browser lacks a feature the button simply doesn't appear (read-aloud) or explains itself
 * (pronunciation check).
 */

const RATE_KEY = "netfener:practice:voice-rate";
const RATE_EVENT = "netfener-voice-rate";
export type VoiceRate = "normal" | "slow";

function readRate(): VoiceRate {
  try { return localStorage.getItem(RATE_KEY) === "slow" ? "slow" : "normal"; } catch { return "normal"; }
}

/** The visitor's chosen reading speed, shared by every Listen button on the page. */
export function useVoiceRate(): [VoiceRate, (rate: VoiceRate) => void] {
  const rate = useSyncExternalStore(
    (notify) => { window.addEventListener(RATE_EVENT, notify); window.addEventListener("storage", notify); return () => { window.removeEventListener(RATE_EVENT, notify); window.removeEventListener("storage", notify); }; },
    readRate,
    () => "normal" as VoiceRate,
  );
  const set = useCallback((next: VoiceRate) => {
    try { localStorage.setItem(RATE_KEY, next); } catch { /* private mode: keep it for this page only */ }
    window.dispatchEvent(new Event(RATE_EVENT));
  }, []);
  return [rate, set];
}

const subscribeNothing = () => () => {};
/** True only in the browser, after hydration, when the feature exists. */
function useClientFlag(check: () => boolean) {
  return useSyncExternalStore(subscribeNothing, check, () => false);
}

const canSpeak = () => typeof window !== "undefined" && "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;

/** Prefers a natural British or American English voice; falls back to any English one. */
function englishVoice(): SpeechSynthesisVoice | undefined {
  const voices = window.speechSynthesis.getVoices().filter((v) => v.lang.toLowerCase().startsWith("en"));
  const rank = (v: SpeechSynthesisVoice) =>
    (/google uk english|daniel|serena|libby|sonia|ryan/i.test(v.name) ? 0 : /google us english|samantha|aria|jenny|guy|natural/i.test(v.name) ? 1 : v.lang === "en-GB" ? 2 : v.lang === "en-US" ? 3 : 4);
  return voices.sort((a, b) => rank(a) - rank(b))[0];
}


let activeOwner: symbol | null = null;
const listeners = new Set<() => void>();
function setOwner(owner: symbol | null) { activeOwner = owner; listeners.forEach((l) => l()); }

/** Reads `text` (or several paragraphs one after another) aloud. */
export function useSpeech() {
  const [owner] = useState(() => Symbol("speech"));
  const supported = useClientFlag(canSpeak);
  const [rate] = useVoiceRate();
  const speaking = useSyncExternalStore((l) => { listeners.add(l); return () => listeners.delete(l); }, () => activeOwner === owner, () => false);

  const stop = useCallback(() => {
    if (!canSpeak()) return;
    window.speechSynthesis.cancel();
    setOwner(null);
  }, []);

  const speak = useCallback((text: string | string[]) => {
    if (!canSpeak()) return;
    const synth = window.speechSynthesis;
    synth.cancel();
    const parts = (Array.isArray(text) ? text : [text]).map(speakable).filter(Boolean);
    if (!parts.length) return;
    const voice = englishVoice();
    setOwner(owner);
    parts.forEach((part, index) => {
      const u = new SpeechSynthesisUtterance(part);
      u.lang = voice?.lang ?? "en-GB";
      if (voice) u.voice = voice;
      u.rate = rate === "slow" ? 0.72 : 0.95;
      if (index === parts.length - 1) u.onend = u.onerror = () => { if (activeOwner === owner) setOwner(null); };
      synth.speak(u);
    });
  }, [owner, rate]);

  useEffect(() => () => { if (activeOwner === owner) { window.speechSynthesis?.cancel(); setOwner(null); } }, [owner]);
  // Some browsers load their voice list late; asking once wakes it up.
  useEffect(() => { if (supported) window.speechSynthesis.getVoices(); }, [supported]);
  return { supported, speaking, speak, stop };
}

/** A small "Dinle" button. Renders nothing where the browser can't read aloud. */
export function ListenButton({ text, locale, label, compact = false, className }: { text: string | string[]; locale: string; label?: string; compact?: boolean; className?: string }) {
  const tr = locale === "tr";
  const { supported, speaking, speak, stop } = useSpeech();
  if (!supported) return null;
  const name = speaking ? (tr ? "Durdur" : "Stop") : label ?? (tr ? "Dinle" : "Listen");
  return (
    <button
      type="button"
      onClick={(e) => { e.preventDefault(); e.stopPropagation(); if (speaking) stop(); else speak(text); }}
      aria-pressed={speaking}
      aria-label={compact ? `${name}: ${speakable(Array.isArray(text) ? text[0] ?? "" : text).slice(0, 80)}` : undefined}
      title={compact ? name : undefined}
      className={className ?? `inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[color:var(--border)] bg-[color:var(--surface)] font-bold text-[color:var(--accent-strong)] transition hover:border-[color:var(--accent)] hover:bg-[color:var(--accent-soft)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--accent)] ${compact ? "size-8 justify-center p-0" : "min-h-9 px-3.5 py-1.5 text-sm"} ${speaking ? "border-[color:var(--accent)] bg-[color:var(--accent-soft)]" : ""}`}
    >
      {speaking ? <Square size={compact ? 13 : 14} fill="currentColor" aria-hidden="true" /> : <Volume2 size={compact ? 15 : 16} aria-hidden="true" />}
      {compact ? null : name}
    </button>
  );
}

/** Normal / slow reading speed, remembered on this device. */
export function VoiceRateToggle({ locale }: { locale: string }) {
  const tr = locale === "tr";
  const supported = useClientFlag(canSpeak);
  const [rate, setRate] = useVoiceRate();
  if (!supported) return null;
  const option = (value: VoiceRate, label: string, Icon: typeof Gauge) => (
    <button type="button" aria-pressed={rate === value} onClick={() => setRate(value)}
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold transition ${rate === value ? "bg-[color:var(--accent)] text-[color:var(--on-accent)]" : "text-[color:var(--muted)] hover:text-[color:var(--foreground)]"}`}>
      <Icon size={14} aria-hidden="true" />{label}
    </button>
  );
  return (
    <div role="group" aria-label={tr ? "Okuma hızı" : "Reading speed"} className="inline-flex items-center gap-1 rounded-full border border-[color:var(--border)] bg-[color:var(--surface)] p-1">
      <Volume2 size={15} className="ml-1.5 text-[color:var(--muted)]" aria-hidden="true" />
      {option("normal", tr ? "Normal" : "Normal", Gauge)}
      {option("slow", tr ? "Yavaş" : "Slow", Turtle)}
    </div>
  );
}

// ---------------------------------------------------------------------------------------------
// Pronunciation check
// ---------------------------------------------------------------------------------------------

type Recognition = {
  lang: string; interimResults: boolean; maxAlternatives: number; continuous: boolean;
  start(): void; stop(): void; abort(): void;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string; confidence: number }>> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
};
function recognitionClass(): (new () => Recognition) | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as { SpeechRecognition?: new () => Recognition; webkitSpeechRecognition?: new () => Recognition };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}



/** Say the sentence; see which words the browser understood. */
export function PronunciationCheck({ target, locale, onScore }: { target: string; locale: string; onScore?: (score: number) => void }) {
  const tr = locale === "tr";
  const supported = useClientFlag(() => recognitionClass() !== null);
  const [state, setState] = useState<"idle" | "listening" | "done" | "error">("idle");
  const [heard, setHeard] = useState("");
  const [error, setError] = useState("");
  const rec = useRef<Recognition | null>(null);
  useEffect(() => () => rec.current?.abort(), []);

  const display = speakable(target).split(/\s+/);
  const result = state === "done" ? comparePronunciation(target, heard) : null;
  // Map compared words back onto the displayed words (same tokenisation per word).
  const counts = display.map((word) => wordsOf(word).length);
  const starts = counts.map((_, i) => counts.slice(0, i).reduce((sum, n) => sum + n, 0));
  const marks = display.map((_, i) => (counts[i] === 0 ? null : (result?.matched.slice(starts[i], starts[i] + counts[i]) ?? []).every(Boolean)));

  const start = () => {
    const Klass = recognitionClass();
    if (!Klass) return;
    rec.current?.abort();
    const r = new Klass();
    r.lang = "en-US"; r.interimResults = false; r.maxAlternatives = 3; r.continuous = false;
    let best = "";
    r.onresult = (e) => {
      const alts = Array.from(e.results[0] ?? []);
      best = alts.map((a) => a.transcript).sort((a, b) => comparePronunciation(target, b).score - comparePronunciation(target, a).score)[0] ?? "";
    };
    r.onerror = (e) => {
      setError(e.error === "not-allowed" || e.error === "service-not-allowed"
        ? (tr ? "Mikrofon izni verilmedi. Tarayıcı ayarlarından mikrofona izin verip tekrar dene." : "Microphone permission was denied. Allow the microphone in your browser settings and try again.")
        : e.error === "no-speech" ? (tr ? "Ses duyulmadı. Mikrofona biraz daha yakın konuşup tekrar dene." : "No speech was heard. Speak a little closer to the microphone and try again.")
        : (tr ? "Ses tanıma şu an çalışmadı. Biraz sonra tekrar dene." : "Speech recognition didn't work just now. Please try again."));
      setState("error");
    };
    r.onend = () => {
      if (!best) { setState((s) => (s === "error" ? s : "idle")); return; }
      setHeard(best);
      setState("done");
      onScore?.(comparePronunciation(target, best).score);
    };
    rec.current = r;
    setError(""); setHeard(""); setState("listening");
    try { r.start(); } catch { setState("error"); setError(tr ? "Mikrofon başlatılamadı." : "The microphone couldn't start."); }
  };

  if (!supported) {
    return <p className="text-xs leading-5 text-[color:var(--muted)]">{tr ? "Telaffuz kontrolü bu tarayıcıda yok (Chrome veya Edge'de çalışır). Kaydedip kendin dinleyebilirsin." : "Pronunciation check isn't available in this browser (it works in Chrome and Edge). You can still record and listen to yourself."}</p>;
  }
  return (
    <div className="rounded-xl border border-[color:var(--border)] bg-[color:var(--surface)] p-3">
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={state === "listening" ? () => rec.current?.stop() : start}
          className={`inline-flex min-h-9 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-bold transition ${state === "listening" ? "bg-rose-600 text-white" : "border border-[color:var(--accent)] text-[color:var(--accent-strong)] hover:bg-[color:var(--accent-soft)]"}`}>
          {state === "listening" ? <Square size={14} fill="currentColor" aria-hidden="true" /> : <Mic size={16} aria-hidden="true" />}
          {state === "listening" ? (tr ? "Dinleniyor… bitir" : "Listening… finish") : state === "done" ? (tr ? "Tekrar dene" : "Try again") : (tr ? "Telaffuzumu kontrol et" : "Check my pronunciation")}
        </button>
        {result ? <span className={`rounded-full px-2.5 py-1 text-xs font-black ${result.score >= 90 ? "bg-emerald-100 text-emerald-800" : result.score >= 65 ? "bg-amber-100 text-amber-900" : "bg-rose-100 text-rose-800"}`}>%{result.score} {result.score >= 90 ? (tr ? "· Harika!" : "· Great!") : result.score >= 65 ? (tr ? "· İyi, biraz daha" : "· Good, nearly there") : (tr ? "· Tekrar dinle ve dene" : "· Listen and try again")}</span> : null}
      </div>
      {state === "listening" ? <p role="status" className="mt-2 text-sm font-semibold text-rose-700">{tr ? "Şimdi cümleyi İngilizce olarak sesli söyle." : "Say the sentence aloud in English now."}</p> : null}
      {result ? (
        <div className="mt-3 space-y-1.5" aria-live="polite">
          <p lang="en" className="text-base leading-8">
            {display.map((word, i) => <span key={i} className={marks[i] === null ? "" : marks[i] ? "rounded px-0.5 text-emerald-700 dark:text-emerald-300" : "rounded bg-rose-100 px-0.5 text-rose-800 underline decoration-wavy dark:bg-rose-950 dark:text-rose-200"}>{word}{i < display.length - 1 ? " " : ""}</span>)}
          </p>
          <p className="text-xs text-[color:var(--muted)]">{tr ? "Duyulan:" : "Heard:"} <span lang="en" className="italic">“{heard}”</span></p>
          {result.score < 90 ? <p className="text-xs text-[color:var(--muted)]">{tr ? "Kırmızı kelimeleri önce dinle, sonra yavaşça tekrar söyle." : "Listen to the red words first, then say them again slowly."}</p> : null}
        </div>
      ) : null}
      {state === "error" ? <p role="alert" className="mt-2 text-sm text-[color:var(--danger)]">{error}</p> : null}
      <p className="mt-2 text-[11px] leading-4 text-[color:var(--muted)]">{tr ? "Ses tanıma tarayıcının kendi hizmetiyle yapılır; Netfener kaydını saklamaz." : "Recognition is done by your browser's own speech service; Netfener doesn't keep your voice."}</p>
    </div>
  );
}
