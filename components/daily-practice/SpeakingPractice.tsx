"use client";

import { Check, Mic, ShieldCheck, Square, Trash2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { ListenButton, PronunciationCheck } from "./speech";

type SpeakingPracticeProps = {
  sentences: string[];
  locale: string;
  completed: number[];
  onComplete: (index: number) => void;
};

export function SpeakingPractice({ sentences, locale, completed, onComplete }: SpeakingPracticeProps) {
  const tr = locale === "tr";
  const [active, setActive] = useState<number | null>(null);
  const [requesting, setRequesting] = useState<number | null>(null);
  const [seconds, setSeconds] = useState(0);
  const [recordings, setRecordings] = useState<Record<number, string>>({});
  const [error, setError] = useState("");
  const recorder = useRef<MediaRecorder | null>(null);
  const stream = useRef<MediaStream | null>(null);
  const recordingUrls = useRef<Record<number, string>>({});
  const players = useRef<Record<number, HTMLAudioElement | null>>({});
  const timeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const ticker = useRef<ReturnType<typeof setInterval> | null>(null);
  const busy = useRef(false);
  const mounted = useRef(true);
  const requestGeneration = useRef(0);

  function clearTimers() {
    if (timeout.current) clearTimeout(timeout.current);
    if (ticker.current) clearInterval(ticker.current);
    timeout.current = null;
    ticker.current = null;
  }

  function pausePlayers(except?: number) {
    Object.entries(players.current).forEach(([key, player]) => {
      if (Number(key) !== except) player?.pause();
    });
  }

  function finishRecording() {
    clearTimers();
    if (recorder.current?.state === "recording") recorder.current.stop();
  }

  useEffect(() => {
    mounted.current = true;
    const urls = recordingUrls.current;
    return () => {
      mounted.current = false;
      requestGeneration.current += 1;
      if (timeout.current) clearTimeout(timeout.current);
      if (ticker.current) clearInterval(ticker.current);
      const media = recorder.current;
      if (media) {
        media.onstop = null;
        media.onerror = null;
        media.ondataavailable = null;
        if (media.state !== "inactive") media.stop();
      }
      stream.current?.getTracks().forEach((track) => track.stop());
      Object.values(urls).forEach((url) => URL.revokeObjectURL(url));
    };
  }, []);

  async function startRecording(index: number) {
    if (busy.current) return;
    setError("");
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      setError(tr ? "Bu tarayıcı mikrofon kaydını desteklemiyor. Cümleyi sesli oku, anlaşılırlığını ve kelime vurgusunu değerlendir, ardından Çalıştım düğmesine bas." : "This browser does not support microphone recording. Read the sentence aloud, review its clarity and word stress, then select Practised.");
      return;
    }
    busy.current = true;
    const generation = ++requestGeneration.current;
    pausePlayers();
    setRequesting(index);
    let input: MediaStream | null = null;
    try {
      input = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (!mounted.current || generation !== requestGeneration.current) {
        input.getTracks().forEach((track) => track.stop());
        return;
      }
      const media = new MediaRecorder(input);
      const chunks: BlobPart[] = [];
      stream.current = input;
      recorder.current = media;
      media.ondataavailable = (event) => {
        if (event.data.size) chunks.push(event.data);
      };
      media.onstop = () => {
        clearTimers();
        input?.getTracks().forEach((track) => track.stop());
        recorder.current = null;
        stream.current = null;
        busy.current = false;
        if (!mounted.current || generation !== requestGeneration.current) return;
        setActive(null);
        setRequesting(null);
        if (!chunks.length) {
          setError(tr ? "Kayıtta ses bulunamadı. Mikrofonunu kontrol edip tekrar dene." : "No audio was captured. Check your microphone and try again.");
          return;
        }
        const previous = recordingUrls.current[index];
        if (previous) URL.revokeObjectURL(previous);
        const url = URL.createObjectURL(new Blob(chunks, { type: media.mimeType || "audio/webm" }));
        recordingUrls.current[index] = url;
        setRecordings({ ...recordingUrls.current });
      };
      media.onerror = () => {
        clearTimers();
        input?.getTracks().forEach((track) => track.stop());
        busy.current = false;
        media.onstop = null;
        if (media.state !== "inactive") media.stop();
        recorder.current = null;
        stream.current = null;
        if (!mounted.current) return;
        setActive(null);
        setRequesting(null);
        setError(tr ? "Kayıt durdu. Mikrofonunu kontrol edip tekrar dene." : "Recording stopped unexpectedly. Check your microphone and try again.");
      };
      media.start();
      setRequesting(null);
      setActive(index);
      setSeconds(0);
      ticker.current = setInterval(() => setSeconds((value) => value + 1), 1000);
      timeout.current = setTimeout(() => {
        if (media.state === "recording") media.stop();
      }, 60_000);
    } catch (cause) {
      input?.getTracks().forEach((track) => track.stop());
      if (!mounted.current || generation !== requestGeneration.current) return;
      busy.current = false;
      setRequesting(null);
      setActive(null);
      const denied = cause instanceof DOMException && (cause.name === "NotAllowedError" || cause.name === "SecurityError");
      setError(denied
        ? (tr ? "Mikrofona erişilemedi. Tarayıcı izinlerini kontrol et veya kayıt yapmadan sesli çalış." : "Microphone access was not granted. Check browser permissions, or practise aloud without recording.")
        : (tr ? "Mikrofon başlatılamadı. Bir mikrofon bağlı olduğundan emin ol veya kayıt yapmadan sesli çalış." : "The microphone could not start. Check that a microphone is connected, or practise aloud without recording."));
    }
  }

  function cancelRequest() {
    requestGeneration.current += 1;
    busy.current = false;
    setRequesting(null);
  }

  function deleteRecording(index: number) {
    players.current[index]?.pause();
    const url = recordingUrls.current[index];
    if (url) URL.revokeObjectURL(url);
    delete recordingUrls.current[index];
    setRecordings({ ...recordingUrls.current });
  }

  const recordingBusy = active !== null || requesting !== null;
  const buttonClass = "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-bold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--accent)] disabled:cursor-not-allowed disabled:opacity-45";

  return <section aria-label={tr ? "Konuşma alıştırmaları" : "Speaking exercises"} className="space-y-4">
    <div className="rounded-2xl border border-[color:var(--border)] bg-[color:var(--accent-soft)] p-5">
      <h2 className="flex items-center gap-2 font-black text-[color:var(--foreground)]"><Mic size={20} aria-hidden="true"/>{tr ? "Oku. Kaydet. Değerlendir." : "Read. Record. Reflect."}</h2>
      <p className="mt-2 text-base leading-7 text-[color:var(--foreground)]">{tr ? "Her cümleyi sesli oku ve istersen kendini kaydet. Kaydını oynatarak anlaşılırlığını, kelime vurgusunu ve anlam gruplarını gözden geçir. Değerlendirmeni tamamlayınca Çalıştım düğmesine bas." : "Read each sentence aloud and record yourself if you wish. Play back your recording to review clarity, word stress and phrasing. Select Practised after reflecting on your delivery."}</p>
      <p className="mt-3 flex items-start gap-2 text-sm leading-6 text-slate-600"><ShieldCheck size={17} className="mt-1 shrink-0" aria-hidden="true"/>{tr ? "Kayıtlar yalnızca bu sayfa açıkken cihazında tutulur ve yüklenmez. Her kayıt en fazla 60 saniyedir." : "Recordings stay on your device while this page is open and are never uploaded. Each recording lasts up to 60 seconds."}</p>
    </div>
    {error && <p role="alert" className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm leading-6 text-amber-950">{error}</p>}
    {sentences.map((sentence, index) => {
      const done = completed.includes(index);
      const isActive = active === index;
      const isRequesting = requesting === index;
      return <article key={`${index}-${sentence}`} aria-labelledby={`speaking-sentence-${index}`} className={`rounded-2xl border bg-white p-5 sm:p-6 ${done ? "border-emerald-200" : "border-slate-200"}`}>
        <div className="flex items-start gap-4">
          <span className={`grid size-10 shrink-0 place-items-center rounded-xl text-sm font-black ${done ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500"}`} aria-label={done ? (tr ? "Tamamlandı" : "Completed") : undefined}>{done ? <Check size={21} aria-hidden="true"/> : index + 1}</span>
          <div className="min-w-0 flex-1">
            <h3 id={`speaking-sentence-${index}`} lang="en" className="flex items-start gap-2 text-lg font-bold leading-8 text-[color:var(--foreground)]"><span className="flex-1">{sentence}</span><ListenButton compact text={sentence} locale={locale} /></h3>
            <div className="mt-4 flex flex-wrap gap-2">
              {isActive ? <button type="button" onClick={finishRecording} className={`${buttonClass} border-rose-600 bg-rose-600 text-white hover:bg-rose-700`}><Square size={15} fill="currentColor" aria-hidden="true"/>{tr ? "Durdur" : "Stop"} · {seconds}s</button>
                : isRequesting ? <button type="button" onClick={cancelRequest} className={`${buttonClass} border-[color:var(--border)] bg-[color:var(--accent-soft)] text-[color:var(--foreground)]`}>{tr ? "Mikrofon bekleniyor · İptal" : "Waiting for microphone · Cancel"}</button>
                : <button type="button" onClick={() => void startRecording(index)} disabled={recordingBusy} className={`${buttonClass} border-[color:var(--accent)] bg-[color:var(--accent)] text-[color:var(--on-accent)] hover:bg-[color:var(--accent-strong)]`}><Mic size={17} aria-hidden="true"/>{recordings[index] ? (tr ? "Yeniden kaydet" : "Record again") : (tr ? "Kaydet" : "Record")}</button>}
              {recordings[index] && <button type="button" onClick={() => deleteRecording(index)} disabled={recordingBusy} aria-label={`${tr ? "Kaydı sil" : "Delete recording"} ${index + 1}`} className={`${buttonClass} border-slate-200 text-slate-500 hover:bg-rose-50 hover:text-rose-700`}><Trash2 size={17} aria-hidden="true"/>{tr ? "Sil" : "Delete"}</button>}
              <button type="button" onClick={() => onComplete(index)} disabled={recordingBusy || done} aria-pressed={done} className={`${buttonClass} ${done ? "border-emerald-200 bg-emerald-50 text-emerald-700 disabled:opacity-100" : "border-slate-200 text-slate-700 hover:border-emerald-300 hover:bg-emerald-50"}`}><Check size={17} aria-hidden="true"/>{done ? (tr ? "Çalışıldı" : "Practised") : (tr ? "Çalıştım" : "Mark practised")}</button>
            </div>
            <div className="mt-4"><PronunciationCheck target={sentence} locale={locale} /></div>
            {isActive && <p role="status" className="mt-3 text-sm font-semibold text-rose-700">{tr ? "Mikrofon açık. Şimdi cümleyi sesli oku." : "Microphone is on. Read the sentence aloud now."}</p>}
            {recordings[index] && <div className="mt-4 rounded-xl bg-slate-50 p-3"><p className="mb-2 text-sm font-semibold text-slate-600">{tr ? "Senin kaydın" : "Your recording"}</p><audio controls preload="metadata" src={recordings[index]} ref={(element) => { players.current[index] = element; }} aria-label={`${tr ? "Kaydı oynat" : "Play your recording"} ${index + 1}`} onPlay={(event) => { if (recordingBusy) { event.currentTarget.pause(); return; } pausePlayers(index); }} className="h-11 w-full"/></div>}
          </div>
        </div>
      </article>;
    })}
    {sentences.length > 0 && sentences.every((_, index) => completed.includes(index)) && <p role="status" className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-center font-bold text-emerald-800">{tr ? "Beş cümleyi de çalıştın. Bugün konuşma pratiğini tamamladın!" : "All five sentences practised. Your speaking practice is complete!"}</p>}
  </section>;
}

export default SpeakingPractice;
