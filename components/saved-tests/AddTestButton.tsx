"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Check, Plus } from "lucide-react";
import { setSavedTestAction } from "@/app/actions/saved-tests";
import { t } from "@/lib/i18n";
import { useLocale } from "@/components/i18n/LocaleProvider";

const pill = "inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-xs font-bold transition disabled:opacity-60";

/**
 * "Ekle" puts the test on the student's Testlerim list; pressing "Eklendi" takes it off again.
 * Guests are sent to sign up, then land on Testlerim with this test ready to add.
 */
export function AddTestButton({ testRef, title, saved: initial, signedIn, goTo }: { testRef: string; title: string; saved: boolean; signedIn: boolean; /** Where to take the learner once the test is added and open for them (e.g. Çocuk Alanı). */ goTo?: string }) {
  const locale = useLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const router = useRouter();
  const [saved, setSaved] = useState(initial);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  if (!signedIn) {
    const next = `/dashboard/testlerim?ekle=${encodeURIComponent(testRef)}`;
    return (
      <Link href={`/register?next=${encodeURIComponent(next)}`} className={`${pill} border-[color:var(--border)] bg-[color:var(--surface)] text-[color:var(--foreground)] hover:border-[color:var(--accent)]`} aria-label={L(`${title}: Testlerime ekle`, `${title}: add to my tests`)}>
        <Plus size={13} aria-hidden="true" /> {L("Ekle", "Add")}
      </Link>
    );
  }

  return (
    <span className="inline-flex flex-col items-start gap-1">
      <button
        type="button"
        disabled={pending}
        aria-pressed={saved}
        aria-label={saved ? L(`${title}: Testlerimden çıkar`, `${title}: remove from my tests`) : L(`${title}: Testlerime ekle`, `${title}: add to my tests`)}
        title={saved ? L("Testlerimden çıkar", "Remove from my tests") : L("Testlerime ekle", "Add to my tests")}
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
        {saved ? <Check size={13} aria-hidden="true" /> : <Plus size={13} aria-hidden="true" />} {saved ? L("Eklendi", "Added") : L("Ekle", "Add")}
      </button>
      {error ? <span role="alert" className="text-[0.7rem] font-semibold text-[color:var(--danger)]">{error}</span> : null}
    </span>
  );
}
