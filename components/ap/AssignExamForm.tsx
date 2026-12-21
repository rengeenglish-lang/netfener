"use client";

import { useState } from "react";
import { Radio, CalendarClock } from "lucide-react";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { t } from "@/lib/i18n";

type Mock = { id: string; title: string; classOnly: boolean };

/**
 * Give the class an exam. Times are typed in the teacher's own time zone and sent as exact
 * moments, so students anywhere see the same deadline.
 */
export function AssignExamForm({ action, mocks, hasClassLink }: { action: (formData: FormData) => void; mocks: Mock[]; hasClassLink: boolean }) {
  const locale = useLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const [mode, setMode] = useState<"LIVE" | "SELF_PACED">("LIVE");
  const [opens, setOpens] = useState("");
  const [due, setDue] = useState("");
  const toIso = (v: string) => (v ? new Date(v).toISOString() : "");
  if (!mocks.length) {
    return <p className="text-sm text-[color:var(--muted)]">{L("Bu derste yayında bir denemeniz yok. Önce bir deneme oluşturup onaya gönderin; yayınlanınca burada seçebilirsiniz.", "You have no published mock for this subject. Create one and send it for approval; once published you can pick it here.")}</p>;
  }
  return (
    <form action={action} className="space-y-4">
      <label className="block text-sm font-bold">
        {L("Deneme", "Mock")}
        <select name="mockId" required className="mt-1 w-full rounded-lg border px-3 py-2 font-normal">
          {mocks.map((m) => <option key={m.id} value={m.id}>{m.title}{m.classOnly ? L(" (yalnızca sınıf)", " (class only)") : ""}</option>)}
        </select>
      </label>

      <fieldset className="grid gap-2 sm:grid-cols-2">
        <legend className="mb-1 text-sm font-bold">{L("Nasıl yapılacak?", "How is it taken?")}</legend>
        <label className={`flex cursor-pointer gap-3 rounded-xl border-2 p-3 ${mode === "LIVE" ? "border-[color:var(--brand)] bg-[color:var(--brand-soft)]" : "border-[color:var(--border)]"}`}>
          <input type="radio" name="mode" value="LIVE" checked={mode === "LIVE"} onChange={() => setMode("LIVE")} className="mt-1" />
          <span><span className="flex items-center gap-1.5 font-black"><Radio size={16} aria-hidden="true" /> {L("Canlı, sınıfta", "Live, in class")}</span><span className="text-xs text-[color:var(--muted)]">{L("Öğrenciler bekleme odasında bekler; siz başlatırsınız, canlı izlersiniz, süre ekler, mesaj gönderir ve bitirirsiniz.", "Students wait in a lobby; you start it, watch live, add time, send messages and end it.")}</span></span>
        </label>
        <label className={`flex cursor-pointer gap-3 rounded-xl border-2 p-3 ${mode === "SELF_PACED" ? "border-[color:var(--brand)] bg-[color:var(--brand-soft)]" : "border-[color:var(--border)]"}`}>
          <input type="radio" name="mode" value="SELF_PACED" checked={mode === "SELF_PACED"} onChange={() => setMode("SELF_PACED")} className="mt-1" />
          <span><span className="flex items-center gap-1.5 font-black"><CalendarClock size={16} aria-hidden="true" /> {L("Kendi zamanında, son teslimli", "Own time, with a deadline")}</span><span className="text-xs text-[color:var(--muted)]">{L("Öğrenciler açılış ile son teslim arasında istedikleri zaman çözer; son teslimde yapılanlar otomatik gönderilir.", "Students take it any time between opening and the deadline; at the deadline whatever is done is submitted.")}</span></span>
        </label>
      </fieldset>

      {mode === "SELF_PACED" ? (
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block text-sm font-bold">
            {L("Açılış (boşsa hemen)", "Opens (now if empty)")}
            <input type="datetime-local" value={opens} onChange={(e) => setOpens(e.target.value)} className="mt-1 w-full rounded-lg border px-3 py-2 font-normal" />
          </label>
          <label className="block text-sm font-bold">
            {L("Son teslim", "Submission deadline")}
            <input type="datetime-local" required value={due} onChange={(e) => setDue(e.target.value)} className="mt-1 w-full rounded-lg border px-3 py-2 font-normal" />
          </label>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block text-sm font-bold">
            {L("Planlanan saat (öğrencilere gösterilir, isteğe bağlı)", "Planned time (shown to students, optional)")}
            <input type="datetime-local" value={opens} onChange={(e) => setOpens(e.target.value)} className="mt-1 w-full rounded-lg border px-3 py-2 font-normal" />
          </label>
          <label className="block text-sm font-bold">
            {L("Bu sınavın görüntülü görüşme bağlantısı (isteğe bağlı)", "Video call link for this exam (optional)")}
            <input name="meetingUrl" type="url" placeholder={hasClassLink ? L("Boşsa sınıfın bağlantısı kullanılır", "Empty: the class link is used") : "https://zoom.us/j/… · https://meet.jit.si/…"} className="mt-1 w-full rounded-lg border px-3 py-2 font-normal" />
            <span className="mt-1 block text-xs font-normal text-[color:var(--muted)]">{L("Öğrenciler bağlantıyı görmez; bekleme odasında yalnızca “Sınav odasına katıl” düğmesi çıkar.", "Students never see the link; the lobby only shows a “Join exam room” button.")}</span>
          </label>
        </div>
      )}
      <input type="hidden" name="opensAtIso" value={toIso(opens)} />
      <input type="hidden" name="dueAtIso" value={mode === "SELF_PACED" ? toIso(due) : ""} />

      <label className="flex items-start gap-2 text-sm">
        <input type="checkbox" name="classOnly" defaultChecked className="mt-1" />
        <span><b>{L("Bu denemeyi genel listeden gizle (yalnızca sınıf)", "Hide this mock from the general list (class only)")}</b><br /><span className="text-xs text-[color:var(--muted)]">{L("Öğrenciler soruları sınavdan önce göremez; deneme yalnızca bu sınav üzerinden açılır.", "Students cannot see the questions before the exam; the mock opens only through this exam.")}</span></span>
      </label>
      <button type="submit" className="primary-button">{mode === "LIVE" ? L("Canlı sınavı oluştur", "Create the live exam") : L("Sınavı ata", "Assign the exam")}</button>
    </form>
  );
}
