"use client";

import { useActionState } from "react";
import { replyStaffMessageAction, type MessageFormState } from "@/app/actions/live-lessons";
import { t } from "@/lib/i18n";
import { useLocale } from "@/components/i18n/LocaleProvider";

/** The student answers a message Netfener staff sent them. */
export function StudentReplyForm({ messageId }: { messageId: string }) {
  const locale = useLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const [state, action, pending] = useActionState(replyStaffMessageAction.bind(null, messageId), { status: "idle" } as MessageFormState);
  if (state.status === "success") return <p role="status" className="mt-3 text-sm font-semibold text-emerald-700">{state.message}</p>;
  return (
    <form action={action} className="mt-3 space-y-2">
      <label className="sr-only" htmlFor={`student-reply-${messageId}`}>{L("Yanıtın", "Your reply")}</label>
      <textarea id={`student-reply-${messageId}`} name="reply" required rows={3} maxLength={4000} className="auth-input" placeholder={L("Yanıtını yaz…", "Write your reply…")} />
      {state.status === "error" ? <p role="alert" className="text-sm font-semibold text-[color:var(--danger)]">{state.message}</p> : null}
      <button type="submit" disabled={pending} className="primary-button text-xs">{pending ? L("Gönderiliyor…", "Sending…") : L("Yanıtla", "Reply")}</button>
    </form>
  );
}
