"use client";

import { useActionState } from "react";
import { Ticket } from "lucide-react";
import { redeemFreePassAction, type FreePassState } from "@/app/actions/saved-tests";

const initial: FreePassState = { status: "idle" };

/** "Ücretsiz geçiş kodun var mı?": a coupon that opens every premium test for some days. */
export function FreePassForm() {
  const [state, action, pending] = useActionState(redeemFreePassAction, initial);
  return (
    <form action={action} className="flex flex-wrap items-end gap-3">
      <div className="min-w-48 flex-1">
        <label className="label" htmlFor="free-pass-code">Ücretsiz geçiş kodu</label>
        <input id="free-pass-code" name="code" required autoComplete="off" placeholder="ÖRNEK-KOD" className="auth-input uppercase" />
      </div>
      <button type="submit" disabled={pending} className="primary-button"><Ticket size={16} aria-hidden="true" /> {pending ? "Kontrol ediliyor…" : "Kodu kullan"}</button>
      {state.status !== "idle" ? (
        <p role="status" className={`w-full text-sm font-semibold ${state.status === "ok" ? "text-[color:var(--success)]" : "text-[color:var(--danger)]"}`}>{state.message}</p>
      ) : null}
    </form>
  );
}
