"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { ArrowRight, Check, Plus, Users } from "lucide-react";
import { addExamAction, replaceExamAction, type ExamAddResult } from "@/app/actions/exam-picks";
import { examCardName } from "@/lib/exam-picks";
import { t } from "@/lib/i18n";
import { useLocale } from "@/components/i18n/LocaleProvider";

/**
 * "Ekle" on a Sınavlar card. Adds the exam and opens its dashboard; without an Gold a second
 * exam opens a pop-up offering to switch to this one instead.
 */
export function ExamAddButton({ code, name, colour, added, dashboardHref, signInNext = "/exams" }: { code: string; name: string; colour: string; added: boolean; /** Where the exam opens once added (its dashboard, or its deneme list). */ dashboardHref: string; signInNext?: string }) {
  const locale = useLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const router = useRouter();
  const [pending, start] = useTransition();
  const [swap, setSwap] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const yes = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!swap) return;
    yes.current?.focus();
    const close = (e: KeyboardEvent) => e.key === "Escape" && setSwap(null);
    document.addEventListener("keydown", close);
    return () => document.removeEventListener("keydown", close);
  }, [swap]);

  const handle = (r: ExamAddResult) => {
    if (r.status === "signIn") router.push(`/register?next=${encodeURIComponent(signInNext)}`);
    else if (r.status === "choosePlan") router.push(r.href);
    else if (r.status === "one-exam") setSwap(r.current);
    else setError(r.message);
  };

  if (added) {
    return (
      <Link href={dashboardHref} aria-label={L(`${name}: panelini aç`, `${name}: open your dashboard`)} className="inline-flex items-center justify-center gap-1.5 rounded-full px-5 py-2.5 text-sm font-black text-white" style={{ background: colour }}>
        <Check size={16} aria-hidden="true" /> {L("Eklendi · Aç", "Added · Open")} <ArrowRight size={16} aria-hidden="true" />
      </Link>
    );
  }

  return (
    <>
      <button type="button" disabled={pending} aria-label={L(`${name}: sınavlarıma ekle`, `${name}: add to my exams`)} onClick={() => start(async () => { setError(null); handle(await addExamAction(code, dashboardHref)); })} className="inline-flex items-center justify-center gap-1.5 rounded-full px-5 py-2.5 text-sm font-black text-white transition hover:brightness-95 disabled:opacity-60" style={{ background: colour }}>
        <Plus size={16} aria-hidden="true" /> {pending ? L("Ekleniyor…", "Adding…") : L("Ekle", "Add")}
      </button>
      {error ? <span role="alert" className="mt-1 block text-xs font-semibold text-[color:var(--danger)]">{error}</span> : null}
      {swap ? (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-950/50 p-4" onClick={() => setSwap(null)}>
          <section role="dialog" aria-modal="true" aria-labelledby="exam-swap-title" className="w-full max-w-md rounded-3xl bg-[color:var(--surface)] p-6 text-left shadow-[0_24px_60px_rgba(15,23,42,.35)] sm:p-8" onClick={(e) => e.stopPropagation()}>
            <h2 id="exam-swap-title" className="text-xl font-black text-[color:var(--foreground)]">{L(`Sınavını ${name} ile değiştirmek ister misin?`, `Switch your exam to ${name}?`)}</h2>
            <p className="mt-3 text-sm leading-6 text-[color:var(--muted)]">
              {locale === "en" ? <>Without Gold you can follow one exam. You are on <b>{examCardName(swap, "en")}</b> now. If you switch, your dashboard opens for {name}; your earlier results stay in your reports.</> : <>Gold olmadan bir sınav takip edebilirsin. Şu an <b>{examCardName(swap)}</b> sınavındasın. Değiştirirsen panelin {name} için açılır; önceki sonuçların raporlarında kalır.</>}
            </p>
            <div className="mt-6 flex flex-col gap-2 sm:flex-row">
              <button ref={yes} type="button" disabled={pending} onClick={() => start(async () => handle(await replaceExamAction(code, dashboardHref)))} className="primary-button flex-1 justify-center">
                {pending ? L("Değiştiriliyor…", "Switching…") : L("Evet, değiştir", "Yes, switch")}
              </button>
              <button type="button" onClick={() => setSwap(null)} className="secondary-button flex-1 justify-center">{L("Hayır", "No")}</button>
            </div>
            <Link href="/planlar#aile" className="mt-4 flex items-center justify-center gap-2 text-sm font-bold text-[color:var(--brand)] underline">
              <Users size={16} aria-hidden="true" /> {L("Gold ile birden fazla sınav ekle", "Add more than one exam with Gold")}
            </Link>
          </section>
        </div>
      ) : null}
    </>
  );
}
