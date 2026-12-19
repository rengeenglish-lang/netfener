"use client";

import { useActionState } from "react";
import { resendStudentVerificationAction, type ResendState } from "@/app/actions/ap-roster";

const TEXT: Record<ResendState["status"], string> = { idle: "", sent: "Sent", verified: "Already verified", limited: "Sent several times this hour; try later", failed: "Could not send" };

export function ResendStudentButton({ studentId }: { studentId: string }) {
  const [state, action, pending] = useActionState(resendStudentVerificationAction.bind(null, studentId), { status: "idle" } as ResendState);
  if (state.status !== "idle") return <span className="text-xs font-semibold" role="status">{TEXT[state.status]}</span>;
  return <form action={action}><button type="submit" disabled={pending} className="text-xs font-bold underline">{pending ? "Sending…" : "Send again"}</button></form>;
}
