"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Play, Square, Clock, Send, Video, AlertTriangle } from "lucide-react";
import { addTimeAction, announceAction, endLiveAction, monitorAction, startLiveAction, stopStudentAction, type LiveResult } from "@/app/actions/ap-class-exams";
import type { MonitorView } from "@/server/services/ap-class-exams.service";
import { WatchPanel } from "@/components/ap/WatchPanel";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { t } from "@/lib/i18n";

const clock = (s: number | null) => (s === null ? "—" : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`);

/** The teacher's live view of a class exam, refreshed every few seconds, with the live controls. */
export function LiveMonitor({ initial }: { initial: MonitorView }) {
  const locale = useLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const [view, setView] = useState(initial);
  const [note, setNote] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(initial.announcement ?? "");
  const [extra, setExtra] = useState(5);
  const [watching, setWatching] = useState<string | null>(null);
  const live = view.mode === "LIVE";

  const take = useCallback((r: LiveResult) => {
    if (r.ok) {
      setView(r.view);
      setError(null);
      if (r.note) setNote(r.note);
    } else setError(r.message);
  }, []);
  const run = async (step: () => Promise<LiveResult>) => {
    setBusy(true);
    try {
      take(await step());
    } finally {
      setBusy(false);
    }
  };

  // Refresh every few seconds while anything can still change.
  const id = view.id;
  const over = view.state === "closed" && !view.students.some((s) => s.status === "writing" || s.status === "break");
  const timer = useRef<ReturnType<typeof setInterval> | undefined>(undefined);
  useEffect(() => {
    if (over) return;
    timer.current = setInterval(() => void monitorAction(id).then(take).catch(() => undefined), 4000);
    return () => clearInterval(timer.current);
  }, [id, over, take]);

  const counts = {
    total: view.students.length,
    online: view.students.filter((s) => s.online).length,
    writing: view.students.filter((s) => s.status === "writing" || s.status === "break").length,
    submitted: view.students.filter((s) => s.status === "submitted").length,
    waiting: view.students.filter((s) => s.status === "not-started").length,
  };
  const statusLabel = { "not-started": L("Başlamadı", "Not started"), writing: L("Çözüyor", "Writing"), break: L("Arada", "On break"), submitted: L("Gönderdi", "Submitted") } as const;

  return (
    <div className="space-y-5">
      {live ? (
        <section className="dashboard-panel flex flex-wrap items-center gap-3" aria-label={L("Canlı sınav kontrolleri", "Live exam controls")}>
          {view.state === "waiting" ? (
            <button type="button" disabled={busy} onClick={() => void run(() => startLiveAction(id))} className="primary-button inline-flex items-center gap-2"><Play size={18} aria-hidden="true" /> {L("Sınavı başlat", "Start the exam")}</button>
          ) : null}
          {view.state === "open" ? (
            <button type="button" disabled={busy} onClick={() => { if (confirm(L("Sınav herkes için bitirilsin mi? Çözülenler gönderilir.", "End the exam for everyone? What is done is submitted."))) void run(() => endLiveAction(id)); }} className="inline-flex items-center gap-2 rounded-xl bg-red-700 px-5 py-3 text-sm font-bold text-white"><Square size={16} aria-hidden="true" /> {L("Sınavı herkes için bitir", "End the exam for everyone")}</button>
          ) : null}
          {view.state === "closed" ? <p className="font-bold">{L("Sınav bitti.", "The exam has ended.")}</p> : null}
          {view.meetingUrl ? <a href={view.meetingUrl} target="_blank" rel="noopener noreferrer" className="secondary-button inline-flex items-center gap-2"><Video size={16} aria-hidden="true" /> {L("Görüşmeyi aç", "Open the call")}</a> : null}
          <span className="ml-auto text-sm font-semibold text-[color:var(--muted)]">{view.state === "waiting" ? L("Öğrenciler bekleme odasında; başlattığınızda girebilirler.", "Students wait in the lobby; they can begin once you start.") : null}</span>
        </section>
      ) : null}

      <section className="grid gap-3 sm:grid-cols-5" aria-label={L("Özet", "Summary")}>
        {[
          [L("Öğrenci", "Students"), counts.total],
          [L("Çevrimiçi", "Online now"), counts.online],
          [L("Çözüyor", "Writing"), counts.writing],
          [L("Gönderdi", "Submitted"), counts.submitted],
          [L("Başlamadı", "Not started"), counts.waiting],
        ].map(([label, n]) => (
          <div key={String(label)} className="dashboard-panel !p-4"><p className="text-2xl font-black">{n}</p><p className="text-xs font-bold text-[color:var(--muted)]">{label}</p></div>
        ))}
      </section>

      {view.state !== "closed" ? (
        <section className="dashboard-panel grid gap-3 lg:grid-cols-2" aria-label={L("Herkese", "For everyone")}>
          <form onSubmit={(e) => { e.preventDefault(); void run(() => announceAction(id, message)); }} className="flex flex-wrap items-end gap-2">
            <label className="block flex-1 text-sm font-bold">
              {L("Tüm ekranlara mesaj", "Message on every screen")}
              <input value={message} onChange={(e) => setMessage(e.target.value)} maxLength={300} placeholder={L("örn. Son 10 dakika!", "e.g. 10 minutes left!")} className="mt-1 w-full rounded-lg border px-3 py-2 font-normal" />
            </label>
            <button type="submit" disabled={busy} className="secondary-button inline-flex items-center gap-1.5"><Send size={15} aria-hidden="true" /> {L("Gönder", "Send")}</button>
          </form>
          <div className="flex flex-wrap items-end gap-2">
            <label className="block text-sm font-bold">
              {L("Herkese ek süre (dk)", "Extra time for everyone (min)")}
              <input type="number" min={1} max={120} value={extra} onChange={(e) => setExtra(Number(e.target.value))} className="mt-1 w-24 rounded-lg border px-3 py-2 font-normal" />
            </label>
            <button type="button" disabled={busy} onClick={() => void run(() => addTimeAction(id, extra))} className="secondary-button inline-flex items-center gap-1.5"><Clock size={15} aria-hidden="true" /> {L("Süre ekle", "Add time")}</button>
          </div>
        </section>
      ) : null}

      {note ? <p role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm font-semibold text-emerald-800">{note}</p> : null}
      {error ? <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-2 text-sm font-semibold text-red-800">{error}</p> : null}

      <section className="dashboard-panel overflow-x-auto" aria-label={L("Öğrenciler", "Students")}>
        <table className="w-full min-w-[900px] text-left text-sm">
          <thead className="text-xs text-[color:var(--muted)]">
            <tr>
              <th className="py-2">{L("Öğrenci", "Student")}</th><th>{L("Durum", "Status")}</th><th>{L("Bölüm · soru", "Section · question")}</th><th>{L("Cevaplanan", "Answered")}</th><th>{L("Kalan süre", "Time left")}</th>
              <th title={L("Sekme/pencere değiştirme", "Left the tab or window")}>{L("Sekme", "Tab")}</th><th title={L("Başka pencere ya da uygulamaya geçme", "Switched to another window or app")}>{L("Pencere", "Window")}</th><th title={L("Tam ekrandan çıkma", "Left full screen")}>{L("Tam ekran", "Full screen")}</th><th title={L("Engellenen kopyala/yapıştır/yazdır", "Blocked copy/paste/print")}>{L("Engellenen", "Blocked")}</th><th><span className="sr-only">{L("İşlem", "Action")}</span></th>
            </tr>
          </thead>
          <tbody>
            {view.students.map((s) => {
              const warn = s.tabSwitches + s.fullscreenExits + s.blockedActions + s.focusLosses;
              const running = s.status === "writing" || s.status === "break";
              return (
                <tr key={s.id} className={`border-t border-[color:var(--border)] align-middle ${warn >= 3 ? "bg-amber-50" : ""}`}>
                  <td className="py-2.5">
                    <span className="flex items-center gap-2 font-bold">
                      <span aria-hidden="true" className={`size-2.5 rounded-full ${s.online ? "bg-emerald-500" : running ? "bg-red-500" : "bg-slate-300"}`} />
                      <button type="button" onClick={() => setWatching(s.id)} className="text-left underline decoration-dotted underline-offset-4 hover:decoration-solid" title={L("Canlı izle", "Watch live")}>{s.name}</button>
                    </span>
                    <span className="text-xs text-[color:var(--muted)]">{running ? (s.online ? L("çevrimiçi", "online") : L("bağlantı yok", "not connected")) : s.email}</span>
                  </td>
                  <td>{statusLabel[s.status]}</td>
                  <td>{s.section ? `${s.section}/${view.sections}${s.currentQuestion ? ` · ${s.currentQuestion}` : ""}` : "—"}</td>
                  <td>{s.status === "not-started" ? "—" : `${s.answered}/${view.questions}`}</td>
                  <td className="tabular-nums">{running ? clock(s.secondsLeft) : "—"}</td>
                  <td>{s.tabSwitches || "—"}</td>
                  <td>{s.focusLosses || "—"}</td>
                  <td>{s.fullscreenExits || "—"}</td>
                  <td>{s.blockedActions || "—"}{warn >= 3 ? <AlertTriangle size={14} className="ml-1 inline text-amber-600" aria-label={L("Çok uyarı", "Many warnings")} /> : null}</td>
                  <td className="whitespace-nowrap text-right">
                    {running ? (
                      <>
                        <button type="button" disabled={busy} onClick={() => void run(() => addTimeAction(id, 5, s.id))} className="mr-3 text-xs font-bold underline">{L("+5 dk", "+5 min")}</button>
                        <button type="button" disabled={busy} onClick={() => { if (confirm(L(`${s.name} için sınav şimdi bitirilsin mi?`, `End ${s.name}'s exam now?`))) void run(() => stopStudentAction(id, s.id)); }} className="text-xs font-bold text-red-700 underline">{L("Bitir", "End")}</button>
                      </>
                    ) : s.status === "submitted" && s.attemptId ? (
                      <a href={`/admin/ap/degerlendirme/${s.attemptId}`} className="text-xs font-bold underline">{L("Değerlendir", "Mark")}</a>
                    ) : null}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {!view.students.length ? <p className="mt-2 text-sm text-[color:var(--muted)]">{L("Bu sınıfta öğrenci yok.", "This class has no students.")}</p> : null}
        {watching ? <WatchPanel assignmentId={id} studentId={watching} onClose={() => setWatching(null)} /> : null}
        <p className="mt-3 text-xs text-[color:var(--muted)]">{L("Bir öğrencinin adına tıklayarak imlecini ve ekranındaki soruyu canlı izleyin ve ona özel uyarı gönderin. ", "Click a student's name to watch their pointer and the question on their screen live, and to send them a private warning. ")}{L("Liste birkaç saniyede bir yenilenir. Yeşil: sınav ekranı açık. Kırmızı: sınav sürüyor ama ekran bağlı değil. Sarı satır: 3 ya da daha çok güvenlik uyarısı.", "The list refreshes every few seconds. Green: exam screen open. Red: exam running but the screen is not connected. Yellow row: 3 or more safety warnings.")}</p>
      </section>
    </div>
  );
}
