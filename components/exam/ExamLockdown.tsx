"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";

const subscribeFullscreen = (onChange: () => void) => {
  document.addEventListener("fullscreenchange", onChange);
  return () => document.removeEventListener("fullscreenchange", onChange);
};
const readFullscreen = () => Boolean(document.fullscreenElement);
const readSupported = () => Boolean(document.fullscreenEnabled && document.documentElement.requestFullscreen);
const noSubscribe = () => () => undefined;

type Lang = "tr" | "en";

const COPY = {
  tr: {
    startTitle: "Sınava tam ekranda başlayın",
    startBody:
      "Sınav tam ekran modunda yapılır. Sınav sırasında kopyalama, yapıştırma, sağ tık, yazdırma ve geliştirici araçları kapalıdır. Sekme veya pencere değiştirmek ve tam ekrandan çıkmak uyarı sayısını artırır.",
    resumeTitle: "Tam ekrana dönün",
    resumeBody: "Sınav tam ekrandan çıkıldığı için duraklatıldı. Devam etmek için tam ekrana dönün. Süre çalışmaya devam eder.",
    start: "Tam ekranda başla",
    resume: "Tam ekrana dön",
    unsupported: "Bu cihaz tam ekran modunu desteklemiyor. Sınavı masaüstü bir tarayıcıda (Chrome, Edge veya Firefox) yapın.",
    exitedFs: "Tam ekrandan çıkıldı",
    tabLeft: "Sekme veya pencere değiştirildi",
    blocked: "Bu işlem sınav sırasında kapalı",
    counter: "Uyarı sayısı",
    watermarkLabel: "Sınav güvenliği",
  },
  en: {
    startTitle: "Start the exam in full screen",
    startBody:
      "The exam is taken in full screen. Copying, pasting, right-click, printing and developer tools are turned off during the exam. Switching tabs or windows and leaving full screen increase the warning count.",
    resumeTitle: "Return to full screen",
    resumeBody: "The exam is paused because full screen was exited. Return to full screen to continue. The timer keeps running.",
    start: "Start in full screen",
    resume: "Return to full screen",
    unsupported: "This device does not support full-screen mode. Take the exam in a desktop browser (Chrome, Edge or Firefox).",
    exitedFs: "Full screen was exited",
    tabLeft: "Tab or window was switched",
    blocked: "This action is turned off during the exam",
    counter: "Warnings",
    watermarkLabel: "Exam security",
  },
} as const;

const BLOCKED_LETTERS = new Set(["a", "c", "p", "s", "u", "v", "x"]);

/**
 * Exam lockdown: the exam runs full screen on a dedicated surface, with no site chrome around it.
 * Copy, cut, paste, drag, right-click, print, save, view-source and developer-tool shortcuts are
 * blocked; leaving full screen or switching tabs pauses the exam behind a prompt and counts a warning;
 * reloading or closing the tab asks for confirmation. Everything runs in the browser, so it deters
 * casual cheating but cannot stop a determined student (for example, a second device or a camera).
 */
export function ExamLockdown({ lang, watermark, children }: { lang: Lang; watermark?: string | null; children: ReactNode }) {
  const t = COPY[lang];
  // Read from the browser after hydration; the server renders the gate, which is the safe default.
  const full = useSyncExternalStore(subscribeFullscreen, readFullscreen, () => false);
  const supported = useSyncExternalStore(noSubscribe, readSupported, () => true);
  const [started, setStarted] = useState(false);
  const [count, setCount] = useState(0);
  const [notice, setNotice] = useState<string | null>(null);
  const startedRef = useRef(false);
  const noticeTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => {
    const bump = (message: string) => {
      setCount((c) => c + 1);
      setNotice(message);
      clearTimeout(noticeTimer.current);
      noticeTimer.current = setTimeout(() => setNotice(null), 4000);
    };
    const block = (e: Event) => e.preventDefault();
    // Exam screens that report warnings to the teacher (class exams) listen for this event.
    const report = (kind: "fullscreen" | "blocked" | "focus") => window.dispatchEvent(new CustomEvent("exam-violation", { detail: kind }));
    const blockClipboard = (e: Event) => {
      e.preventDefault();
      bump(t.blocked);
      report("blocked");
    };
    const onFullscreen = () => {
      if (!document.fullscreenElement && startedRef.current) {
        bump(t.exitedFs);
        report("fullscreen");
      }
    };
    const onVisibility = () => {
      if (document.visibilityState === "hidden" && startedRef.current) bump(t.tabLeft);
    };
    // Focus moved to another window or app while the exam is still on screen (a minimised window
    // or another tab is caught by visibilitychange instead).
    const onBlur = () => {
      if (!startedRef.current) return;
      setTimeout(() => {
        if (document.visibilityState === "visible" && !document.hasFocus()) {
          bump(t.tabLeft);
          report("focus");
        }
      }, 150);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      const mod = e.ctrlKey || e.metaKey;
      const devtools = mod && e.shiftKey && (key === "i" || key === "j" || key === "c");
      const clipboardOrPrint = mod && BLOCKED_LETTERS.has(key);
      const pasteShortcut = e.shiftKey && e.key === "Insert";
      if (e.key === "F12" || e.key === "PrintScreen" || devtools || clipboardOrPrint || pasteShortcut) {
        e.preventDefault();
        e.stopPropagation();
        if (!e.repeat) {
          bump(t.blocked);
          report("blocked");
        }
      }
    };
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      if (!startedRef.current) return;
      e.preventDefault();
      e.returnValue = "";
    };

    document.addEventListener("fullscreenchange", onFullscreen);
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("blur", onBlur);
    document.addEventListener("keydown", onKeyDown, true);
    document.addEventListener("copy", blockClipboard, true);
    document.addEventListener("cut", blockClipboard, true);
    document.addEventListener("paste", blockClipboard, true);
    document.addEventListener("dragstart", block, true);
    document.addEventListener("drop", block, true);
    document.addEventListener("contextmenu", block, true);
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => {
      document.removeEventListener("fullscreenchange", onFullscreen);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("blur", onBlur);
      document.removeEventListener("keydown", onKeyDown, true);
      document.removeEventListener("copy", blockClipboard, true);
      document.removeEventListener("cut", blockClipboard, true);
      document.removeEventListener("paste", blockClipboard, true);
      document.removeEventListener("dragstart", block, true);
      document.removeEventListener("drop", block, true);
      document.removeEventListener("contextmenu", block, true);
      window.removeEventListener("beforeunload", onBeforeUnload);
      clearTimeout(noticeTimer.current);
    };
  }, [t]);

  // Printing is blocked by hiding the whole page while a print is requested.
  useEffect(() => {
    const style = document.createElement("style");
    style.textContent = "@media print { html, body { display: none !important; } }";
    document.head.appendChild(style);
    return () => style.remove();
  }, []);

  const enter = () => {
    void document.documentElement
      .requestFullscreen()
      .then(() => {
        startedRef.current = true;
        setStarted(true);
      })
      .catch(() => undefined);
  };

  return (
    <div className="fixed inset-0 z-[500] flex select-none flex-col overflow-y-auto bg-white text-slate-900 [&_input]:select-text [&_textarea]:select-text">
      {children}

      {notice ? (
        <div role="alert" className="fixed left-1/2 top-3 z-[520] -translate-x-1/2 rounded-xl bg-red-600 px-4 py-2 text-sm font-bold text-white shadow-lg">
          {notice}
        </div>
      ) : null}

      {count > 0 ? (
        <div className="fixed bottom-3 right-3 z-[520] rounded-full bg-slate-900/85 px-3 py-1 text-xs font-bold text-white">
          {t.counter}: {count}
        </div>
      ) : null}

      {watermark ? (
        <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[510] overflow-hidden opacity-[0.05]">
          <div className="absolute -inset-1/2 flex rotate-[-24deg] flex-wrap content-start gap-x-16 gap-y-12 text-base font-black text-slate-900">
            {Array.from({ length: 80 }, (_, i) => (
              <span key={i} className="whitespace-nowrap">
                {t.watermarkLabel} · {watermark}
              </span>
            ))}
          </div>
        </div>
      ) : null}

      {!full ? (
        <div role="dialog" aria-modal="true" aria-labelledby="exam-gate-title" className="fixed inset-0 z-[600] grid place-items-center bg-slate-950/90 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 text-slate-900 shadow-2xl">
            <h2 id="exam-gate-title" className="text-xl font-black">
              {started ? t.resumeTitle : t.startTitle}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">{!supported ? t.unsupported : started ? t.resumeBody : t.startBody}</p>
            {supported ? (
              <button type="button" onClick={enter} className="mt-5 w-full rounded-xl bg-blue-700 px-4 py-3 font-bold text-white hover:bg-blue-800 focus:outline-none focus-visible:ring-4 focus-visible:ring-blue-300">
                {started ? t.resume : t.start}
              </button>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}
