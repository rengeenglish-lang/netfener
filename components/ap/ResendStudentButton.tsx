"use client";

import { useActionState } from "react";
import { resendStudentVerificationAction, type ResendState } from "@/app/actions/ap-roster";
import { t } from "@/lib/i18n";
import { useLocale } from "@/components/i18n/LocaleProvider";

const TEXT: Record<ResendState["status"], string> = { idle: "", sent: "Sent", verified: "Already verified", limited: "Sent several times this hour; try later", failed: "Could not send" };
const TEXT_TR: Record<ResendState["status"], string> = { idle: "", sent: "Gönderildi", verified: "Zaten doğrulanmış", limited: "Bu saat içinde birkaç kez gönderildi; daha sonra deneyin", failed: "Gönderilemedi" };

export function ResendStudentButton({ studentId }: { studentId: string }) {
  const locale = useLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const [state, action, pending] = useActionState(resendStudentVerificationAction.bind(null, studentId), { status: "idle" } as ResendState);
  if (state.status !== "idle") return <span className="text-xs font-semibold" role="status">{(locale === "tr" ? TEXT_TR : TEXT)[state.status]}</span>;
  return <form action={action}><button type="submit" disabled={pending} className="text-xs font-bold underline">{pending ? L("Gönderiliyor…", "Sending…") : L("Yeniden gönder", "Send again")}</button></form>;
}
