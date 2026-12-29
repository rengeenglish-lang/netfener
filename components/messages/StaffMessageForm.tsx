"use client";

import { useActionState, useRef, useEffect } from "react";
import { sendStaffMessageAction, type MessageFormState } from "@/app/actions/live-lessons";
import { t } from "@/lib/i18n";
import { useLocale } from "@/components/i18n/LocaleProvider";

/** Staff write to a student: a fixed student (their admin page) or any student by email. */
export function StaffMessageForm({ studentId, studentName }: { studentId?: string; studentName?: string }) {
  const locale = useLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const [state, action, pending] = useActionState(sendStaffMessageAction, { status: "idle" } as MessageFormState);
  const form = useRef<HTMLFormElement>(null);
  useEffect(() => { if (state.status === "success") form.current?.reset(); }, [state]);
  const id = studentId ?? "new";
  return (
    <form ref={form} action={action} className="mt-4 space-y-3">
      {studentId ? <input type="hidden" name="studentId" value={studentId} /> : (
        <div>
          <label className="label" htmlFor={`message-email-${id}`}>{L("Öğrencinin e-posta adresi", "Student's email address")}</label>
          <input id={`message-email-${id}`} name="email" type="email" required className="auth-input" placeholder="ogrenci@ornek.com" />
        </div>
      )}
      <div>
        <label className="label" htmlFor={`message-body-${id}`}>{studentName ? L(`${studentName} için mesajınız`, `Your message to ${studentName}`) : L("Mesajınız", "Your message")}</label>
        <textarea id={`message-body-${id}`} name="body" required minLength={2} maxLength={4000} rows={4} className="auth-input" placeholder={L("Öğrenciye yazmak istediğinizi yazın…", "Write your message to the student…")} />
      </div>
      {state.status === "error" ? <p role="alert" className="text-sm font-semibold text-[color:var(--danger)]">{state.message}</p> : null}
      {state.status === "success" ? <p role="status" className="text-sm font-semibold text-emerald-700">{state.message}</p> : null}
      <button type="submit" disabled={pending} className="primary-button text-sm">{pending ? L("Gönderiliyor…", "Sending…") : L("Mesajı gönder", "Send message")}</button>
      <p className="text-xs text-[color:var(--muted)]">{L("Öğrenci bir bildirim alır ve mesajı Mesajlarım sayfasında görüp yanıtlayabilir.", "The student gets a notification and can read and answer it on their My messages page.")}</p>
    </form>
  );
}
