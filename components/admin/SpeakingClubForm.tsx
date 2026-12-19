"use client";
import { useActionState } from "react";
import { saveSpeakingClubRoomsAction, type RoomsFormState } from "@/app/actions/speaking-club";
import { t } from "@/lib/i18n";
import { useLocale } from "@/components/i18n/LocaleProvider";

type Room = { key: "A" | "B" | "C"; name: string; bands: string; url: string; schedule: string };

/** The three level rooms (ELEMENTARY A, INTERMEDIATE B, ADVANCED C) and a shared note. */
export function SpeakingClubForm({ rooms, note, counts }: { rooms: Room[]; note: string; counts: Record<string, number> }) {
  const locale = useLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const [state, formAction, pending] = useActionState(saveSpeakingClubRoomsAction, { status: "idle" } as RoomsFormState);
  return (
    <form action={formAction} className="max-w-2xl space-y-5">
      {rooms.map((r) => (
        <fieldset key={r.key} className="panel space-y-3">
          <legend className="text-lg font-extrabold">
            {r.name} <span className="text-sm font-normal text-[color:var(--muted)]">({r.bands} · {L(`${counts[r.key] ?? 0} öğrenci`, `${counts[r.key] ?? 0} students`)})</span>
          </legend>
          <label className="label block">
            {L("Toplantı bağlantısı", "Meeting link")}
            <input name={`url_${r.key}`} type="url" defaultValue={r.url} className="auth-input mt-1" placeholder={L("https://meet.jit.si/… veya Zoom/Meet bağlantısı", "https://meet.jit.si/… or a Zoom/Meet link")} />
          </label>
          <label className="label block">
            {L("Gün ve saat", "Day and time")}
            <input name={`schedule_${r.key}`} defaultValue={r.schedule} maxLength={200} className="auth-input mt-1" placeholder={L("Her Cuma 21:00", "Every Friday 21:00")} />
          </label>
        </fieldset>
      ))}
      <label className="label block">
        {L("Tüm gruplara not (isteğe bağlı)", "Note to all groups (optional)")}
        <textarea name="note" defaultValue={note} maxLength={600} rows={3} className="auth-input mt-1" placeholder={L("Kamera ve mikrofonunu hazırla; her oturumda bir konu üzerine konuşuyoruz.", "Have your camera and microphone ready; each session we talk about one topic.")} />
      </label>
      {state.status === "error" ? <p role="alert" className="text-sm font-semibold text-[color:var(--danger)]">{state.message}</p> : null}
      {state.status === "success" ? <p role="status" className="text-sm font-semibold text-[color:var(--success)]">{state.message}</p> : null}
      <button type="submit" disabled={pending} className="primary-button">{pending ? L("Kaydediliyor…", "Saving…") : L("Kaydet", "Save")}</button>
    </form>
  );
}
