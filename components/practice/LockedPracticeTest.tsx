import Link from "next/link";
import { Lock } from "lucide-react";
import { PRACTICE_PLANS_HREF, type PracticeTestGate } from "@/lib/practice-test-access";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

type Props = {
  gate: Exclude<PracticeTestGate, "open">;
  exam: "IELTS" | "TOEFL";
  testTitle: string;
  /** Where to come back to after signing in. */
  returnTo: string;
  libraryHref: string;
  freeHref: string;
};

/** Shown in place of a premium practice test the visitor cannot open yet. */
export async function LockedPracticeTest({ gate, exam, testTitle, returnTo, libraryHref, freeHref }: Props) {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  return (
    <main className="mx-auto w-full max-w-2xl px-4 py-16 sm:px-6">
      <div className="panel text-center">
        <span className="mx-auto inline-flex size-12 items-center justify-center rounded-full bg-[color:var(--brand-soft)]">
          <Lock size={22} aria-hidden="true" />
        </span>
        <p className="eyebrow mt-4">{exam} · {L("Premium deneme", "Premium mock")}</p>
        <h1 className="mt-1 text-2xl font-black" lang="en">{testTitle}</h1>
        <p className="page-copy mt-3">
          {gate === "sign-in"
            ? L(`Practice Test 1 ve 2 herkese ücretsiz. Diğer ${exam} denemeleri Deneme Sınavı planlarına dahildir; önce giriş yap.`, `Practice Tests 1 and 2 are free for everyone. The other ${exam} mocks are included in the Mock Exam plans; sign in first.`)
            : L(`Practice Test 1 ve 2 herkese ücretsiz. Diğer ${exam} denemeleri Deneme Sınavı planlarına dahildir.`, `Practice Tests 1 and 2 are free for everyone. The other ${exam} mocks are included in the Mock Exam plans.`)}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          {gate === "sign-in" ? (
            <Link href={`/sign-in?next=${encodeURIComponent(returnTo)}`} className="primary-button">{L("Giriş yap", "Sign in")}</Link>
          ) : (
            <Link href={PRACTICE_PLANS_HREF} className="primary-button">{L("Planları gör", "See plans")}</Link>
          )}
          <Link href={freeHref} className="secondary-button">{L("Ücretsiz Test 1’i çöz", "Take free Test 1")}</Link>
        </div>
        <p className="mt-6 text-sm"><Link href={libraryHref} className="font-bold underline">{L("← Kütüphaneye dön", "← Back to the library")}</Link></p>
      </div>
    </main>
  );
}
