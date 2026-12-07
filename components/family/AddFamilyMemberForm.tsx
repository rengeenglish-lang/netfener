"use client";

import { useActionState, useRef, useEffect } from "react";
import { UserPlus } from "lucide-react";
import { addFamilyMemberAction, type FamilyFormState } from "@/app/actions/family";

/** "Aile üyesi ekle": a name is all a member profile needs. */
export function AddFamilyMemberForm({ remaining }: { remaining: number }) {
  const [state, action, pending] = useActionState<FamilyFormState, FormData>(addFamilyMemberAction, { status: "idle" });
  const form = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (!pending && state.status === "idle") form.current?.reset();
  }, [pending, state]);
  return (
    <form ref={form} action={action} className="flex flex-col gap-2 sm:flex-row sm:items-end">
      <label className="flex-1">
        <span className="label">Aile üyesinin adı</span>
        <input name="name" required minLength={2} maxLength={60} placeholder="ör. Ayşe" className="auth-input" autoComplete="off" />
      </label>
      <button type="submit" disabled={pending} className="primary-button justify-center whitespace-nowrap">
        <UserPlus size={17} aria-hidden="true" /> {pending ? "Ekleniyor…" : "Aile üyesi ekle"}
      </button>
      <span className="sr-only" aria-live="polite">{remaining} yer kaldı</span>
      {state.status === "error" ? <p role="alert" className="text-sm font-semibold text-[color:var(--danger)] sm:basis-full">{state.message}</p> : null}
    </form>
  );
}
