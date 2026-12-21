"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Eye, MousePointer2, Send, X } from "lucide-react";
import { alertStudentAction, watchStudentAction } from "@/app/actions/ap-class-exams";
import type { WatchView } from "@/server/services/ap-class-exams.service";
import { RichText } from "@/components/ap/RichText";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { t } from "@/lib/i18n";

/**
 * Watching one student: their pointer moving over a frame shaped like their exam window, what it
 * is over, the question on their screen and their answer, their warnings, and a private warning.
 * The student's screen sends the pointer only while this panel is open.
 */
export function WatchPanel({ assignmentId, studentId, onClose }: { assignmentId: string; studentId: string; onClose: () => void }) {
  const locale = useLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const [view, setView] = useState<WatchView | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [dot, setDot] = useState<{ x: number; y: number } | null>(null);
  const [text, setText] = useState("");
  const [sent, setSent] = useState<string | null>(null);
  const replay = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  useEffect(() => {
    let alive = true;
    const tick = async () => {
      const r = await watchStudentAction(assignmentId, studentId).catch(() => null);
      if (!alive || !r) return;
      if (!r.ok) return setError(r.message);
      setError(null);
      setView(r.view);
      // Replay the last second of movement smoothly instead of jumping to the last point.
      const pts = r.view.pointer?.points ?? [];
      replay.current.forEach(clearTimeout);
      replay.current = [];
      if (pts.length) {
        const t0 = pts[0].t;
        for (const p of pts) replay.current.push(setTimeout(() => setDot({ x: p.x, y: p.y }), Math.min(1000, Math.max(0, p.t - t0))));
      }
    };
    void tick();
    const timer = setInterval(() => void tick(), 1000);
    return () => {
      alive = false;
      clearInterval(timer);
      replay.current.forEach(clearTimeout);
    };
  }, [assignmentId, studentId]);

  const zone = (z: string | null | undefined) => {
    if (!z) return L("—", "—");
    if (z.startsWith("choice-")) return L(`${z.slice(7)} seçeneği`, `Choice ${z.slice(7)}`);
    if (z.startsWith("panel-")) return L(`Araç paneli (${z.slice(6)})`, `Tool panel (${z.slice(6)})`);
    const names: Record<string, [string, string]> = { question: ["Soru metni", "Question text"], passage: ["Metin / kaynak", "Passage / source"], "answer-box": ["Cevap kutusu", "Answer box"], navigation: ["Alt gezinme çubuğu", "Bottom navigation bar"], tools: ["Üst araç çubuğu", "Top tool bar"], calculator: ["Hesap makinesi", "Calculator"] };
    return names[z] ? L(names[z][0], names[z][1]) : z;
  };
  const eventName: Record<string, [string, string]> = { tab: ["Sekmeden çıktı / küçülttü", "Left the tab / minimised"], "fullscreen-exit": ["Tam ekrandan çıktı", "Left full screen"], blocked: ["Engellenen işlem", "Blocked action"], "other-window": ["Başka pencereye geçti", "Switched to another window"], "teacher-alert": ["Uyarı gönderildi", "Warning sent"] };
  const p = view?.pointer;
  const ratio = p ? p.vh / p.vw : 9 / 16;

  return createPortal(
    <div role="dialog" aria-modal="true" aria-label={L("Öğrenciyi izle", "Watch student")} className="fixed inset-0 z-[60] flex justify-end bg-black/40" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="h-full w-full max-w-xl overflow-y-auto bg-[color:var(--surface)] p-5 shadow-2xl">
        <div className="flex items-center justify-between gap-3">
          <h2 className="flex items-center gap-2 text-lg font-black"><Eye size={20} aria-hidden="true" /> {view?.student.name ?? "…"}</h2>
          <button type="button" onClick={onClose} aria-label={L("Kapat", "Close")} className="rounded p-1 focus-ring"><X size={20} aria-hidden="true" /></button>
        </div>
        {error ? <p role="alert" className="mt-2 text-sm font-semibold text-red-700">{error}</p> : null}
        {view?.status === "not-started" ? <p className="mt-4 text-sm">{L("Bu öğrenci sınava henüz başlamadı.", "This student has not started the exam yet.")}</p> : null}
        {view?.status === "submitted" ? <p className="mt-4 text-sm">{L("Bu öğrenci sınavı gönderdi.", "This student has submitted the exam.")}</p> : null}

        {view?.status === "writing" ? (
          <>
            <p className="mt-3 text-xs text-[color:var(--muted)]">{L("Öğrencinin sınav penceresi (oranı korunarak). İmleç saniyede bir güncellenir; öğrencinin masaüstü ya da diğer uygulamaları görünmez.", "The student's exam window, to scale. The pointer updates every second; their desktop and other apps are not shown.")}</p>
            <div className="relative mt-2 w-full overflow-hidden rounded-xl border-2 border-slate-400 bg-slate-50" style={{ paddingTop: `${Math.min(80, ratio * 100)}%` }}>
              <div className="absolute inset-x-0 top-0 h-[9%] border-b border-dashed border-slate-300 bg-slate-100" />
              <div className="absolute inset-x-0 bottom-0 h-[9%] border-t border-dashed border-slate-300 bg-slate-100" />
              {dot && p ? (
                <MousePointer2 size={22} className="absolute -translate-x-[3px] -translate-y-[2px] fill-red-600 text-red-700 drop-shadow transition-all duration-150 ease-linear" style={{ left: `${dot.x * 100}%`, top: `${dot.y * 100}%` }} aria-hidden="true" />
              ) : (
                <p className="absolute inset-0 grid place-items-center text-xs font-semibold text-[color:var(--muted)]">{L("İmleç bekleniyor (birkaç saniye sürebilir)…", "Waiting for the pointer (can take a few seconds)…")}</p>
              )}
            </div>
            <p className="mt-2 text-sm"><b>{L("İmleç şurada", "Pointer over")}:</b> {zone(p?.over)}</p>

            {view.question ? (
              <div className="mt-4 rounded-xl border p-3">
                <p className="text-xs font-bold uppercase tracking-wide text-[color:var(--muted)]">{L(`Ekrandaki soru: ${view.question.number}`, `Question on screen: ${view.question.number}`)}{view.question.flagged ? L(" · incelemeye işaretli", " · marked for review") : ""}</p>
                <div className="mt-1 text-sm"><RichText text={view.question.prompt} /></div>
                {view.question.type === "MCQ" ? (
                  <ul className="mt-2 space-y-1 text-sm">
                    {view.question.choices.map((c, i) => {
                      const letter = "ABCDEF"[i];
                      const chosen = view.question!.answer === letter;
                      const pointed = p?.over === `choice-${letter}`;
                      return <li key={letter} className={`rounded-lg border px-2 py-1 ${chosen ? "border-[color:var(--brand)] bg-[color:var(--brand-soft)] font-bold" : ""} ${pointed ? "ring-2 ring-red-500" : ""}`}>{letter}) <RichText text={c} />{chosen ? L(" ← seçti", " ← chosen") : ""}</li>;
                    })}
                  </ul>
                ) : (
                  <p className="mt-2 whitespace-pre-line rounded-lg bg-[color:var(--canvas)] p-2 text-sm">{view.question.answer || L("(henüz cevap yok)", "(no answer yet)")}</p>
                )}
              </div>
            ) : null}

            <div className="mt-4 grid grid-cols-4 gap-2 text-center text-xs">
              {[
                [L("Sekme / küçültme", "Tab / minimise"), view.warnings?.tab ?? 0],
                [L("Başka pencere", "Other window"), view.warnings?.focus ?? 0],
                [L("Tam ekran", "Full screen"), view.warnings?.fullscreen ?? 0],
                [L("Engellenen", "Blocked"), view.warnings?.blocked ?? 0],
              ].map(([label, n]) => <div key={String(label)} className={`rounded-lg border p-2 ${Number(n) ? "border-amber-400 bg-amber-50" : ""}`}><b className="block text-lg">{n}</b>{label}</div>)}
            </div>
            {view.events.length ? (
              <ul className="mt-3 space-y-0.5 text-xs text-[color:var(--muted)]">
                {view.events.map((e, i) => <li key={i}>{new Date(e.at).toLocaleTimeString(locale === "tr" ? "tr-TR" : "en-GB")} · {eventName[e.kind] ? L(eventName[e.kind][0], eventName[e.kind][1]) : e.kind}</li>)}
              </ul>
            ) : null}

            <form
              className="mt-4 flex flex-wrap items-end gap-2"
              onSubmit={async (e) => {
                e.preventDefault();
                const r = await alertStudentAction(assignmentId, studentId, text);
                if (r.ok) {
                  setSent(text);
                  setText("");
                } else setError(r.message);
              }}
            >
              <label className="block flex-1 text-sm font-bold">
                {L("Bu öğrenciye özel uyarı", "Private warning to this student")}
                <input value={text} onChange={(e) => setText(e.target.value)} maxLength={300} required placeholder={L("örn. Gözlerin ekranında olsun lütfen.", "e.g. Keep your eyes on your screen, please.")} className="mt-1 w-full rounded-lg border px-3 py-2 font-normal" />
              </label>
              <button type="submit" className="secondary-button inline-flex items-center gap-1.5"><Send size={15} aria-hidden="true" /> {L("Uyar", "Warn")}</button>
            </form>
            {sent ? <p role="status" className="mt-1 text-xs font-semibold text-emerald-700">{L("Uyarı öğrencinin ekranında gösterildi.", "Warning shown on the student's screen.")}</p> : null}
          </>
        ) : null}
      </div>
    </div>,
    document.body,
  );
}
