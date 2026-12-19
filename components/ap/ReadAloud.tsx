"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { Square, Volume2 } from "lucide-react";
import { t } from "@/lib/i18n";
import { useLocale } from "@/components/i18n/LocaleProvider";

const supported = () => typeof window !== "undefined" && "speechSynthesis" in window;

/**
 * Read aloud (an approved accommodation): the browser's own speech reads the passage, question and
 * choices in English. Nothing is sent anywhere.
 */
export function ReadAloud({ text, contrast }: { text: string; contrast: boolean }) {
  const locale = useLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const available = useSyncExternalStore(() => () => {}, supported, () => false);
  const [speaking, setSpeaking] = useState(false);

  // Stop when the question changes or the screen closes.
  useEffect(() => () => {
    if (supported()) window.speechSynthesis.cancel();
  }, [text]);

  if (!available) return null;
  const start = () => {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "en-US";
    u.rate = 0.95;
    const voice = window.speechSynthesis.getVoices().find((v) => v.lang.startsWith("en"));
    if (voice) u.voice = voice;
    u.onend = () => setSpeaking(false);
    u.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(u);
  };
  const stop = () => {
    window.speechSynthesis.cancel();
    setSpeaking(false);
  };
  return (
    <button
      type="button"
      onClick={speaking ? stop : start}
      aria-pressed={speaking}
      className={`flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-bold focus-ring ${speaking ? (contrast ? "bg-yellow-200 text-black" : "bg-[color:var(--brand)] text-white") : ""}`}
    >
      {speaking ? <Square size={14} aria-hidden="true" /> : <Volume2 size={14} aria-hidden="true" />} {speaking ? L("Okumayı durdur", "Stop reading") : L("Sesli oku", "Read aloud")}
    </button>
  );
}
