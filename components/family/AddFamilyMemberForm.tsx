"use client";

import { useActionState, useRef, useEffect } from "react";
import { UserPlus } from "lucide-react";
import { addFamilyMemberAction, type FamilyFormState } from "@/app/actions/family";
import { t } from "@/lib/i18n";
import { useLocale } from "@/components/i18n/LocaleProvider";

/** "Aile üyesi ekle": a name is all a member profile needs. */
export function AddFamilyMemberForm({ remaining }: { remaining: number }) {
  const locale = useLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const [state, action, pending] = useActionState<FamilyFormState, FormData>(addFamilyMemberAction, { status: "idle" });
  const form = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (!pending && state.status === "idle") form.current?.reset();
  }, [pending, state]);
  return (
    <form ref={form} action={action} className="flex flex-col gap-2 sm:flex-row sm:items-end">
      <label className="flex-1">
        <span className="label">{L("Aile üyesinin adı", "Family member's name")}</span>
        <input name="name" required minLength={2} maxLength={60} placeholder={L("ör. Ayşe", "e.g. Ayşe")} className="auth-input" autoComplete="off" />
      </label>
      <button type="submit" disabled={pending} className="primary-button justify-center whitespace-nowrap">
        <UserPlus size={17} aria-hidden="true" /> {pending ? L("Ekleniyor…", "Adding…") : L("Aile üyesi ekle", "Add family member")}
      </button>
      <span className="sr-only" aria-live="polite">{remaining} {L("yer kaldı", "places left")}</span>
      {state.status === "error" ? <p role="alert" className="text-sm font-semibold text-[color:var(--danger)] sm:basis-full">{state.message}</p> : null}
    </form>
  );
}
