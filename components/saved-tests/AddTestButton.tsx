"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Check, Plus } from "lucide-react";
import { setSavedTestAction } from "@/app/actions/saved-tests";

const pill = "inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-xs font-bold transition disabled:opacity-60";

/**
 * "Ekle" puts the test on the student's Testlerim list; pressing "Eklendi" takes it off again.
 * Guests are sent to sign up, then land on Testlerim with this test ready to add.
 */
export function AddTestButton({ testRef, title, saved: initial, signedIn, goTo }: { testRef: string; title: string; saved: boolean; signedIn: boolean; /** Where to take the learner once the test is added and open for them (e.g. Çocuk Alanı). */ goTo?: string }) {
  const router = useRouter();
  const [saved, setSaved] = useState(initial);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  if (!signedIn) {
    const next = `/dashboard/testlerim?ekle=${encodeURIComponent(testRef)}`;
    return (
      <Link href={`/register?next=${encodeURIComponent(next)}`} className={`${pill} border-[color:var(--border)] bg-[color:var(--surface)] text-[color:var(--foreground)] hover:border-[color:var(--accent)]`} aria-label={`${title}: Testlerime ekle`}>
        <Plus size={13} aria-hidden="true" /> Ekle
      </Link>
    );
  }

  return (
    <span className="inline-flex flex-col items-start gap-1">
      <button
        type="button"
        disabled={pending}
        aria-pressed={saved}
        aria-label={saved ? `${title}: Testlerimden çıkar` : `${title}: Testlerime ekle`}
        title={saved ? "Testlerimden çıkar" : "Testlerime ekle"}
        onClick={() =>
          start(async () => {
            setError(null);
            const r = await setSavedTestAction(testRef, !saved);
            if (r.ok) {
              setSaved(r.saved);
              if (r.saved && goTo) router.push(goTo);
            }
            else if (r.choosePlan) router.push(r.choosePlan);
            else setError(r.message);
          })
        }
        className={`${pill} ${saved ? "border-[color:var(--success)] bg-[color:var(--success-soft)] text-[color:var(--success)]" : "border-[color:var(--border)] bg-[color:var(--surface)] text-[color:var(--foreground)] hover:border-[color:var(--accent)]"}`}
      >
        {saved ? <Check size={13} aria-hidden="true" /> : <Plus size={13} aria-hidden="true" />} {saved ? "Eklendi" : "Ekle"}
      </button>
      {error ? <span role="alert" className="text-[0.7rem] font-semibold text-[color:var(--danger)]">{error}</span> : null}
    </span>
  );
}
