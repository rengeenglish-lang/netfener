"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { ArrowRight, Check, Plus, Users } from "lucide-react";
import { addEsolLevelAction, moveToNextEsolLevelAction, switchToEsolLevelAction, type EsolAddResult } from "@/app/actions/esol";
import { LEVELS } from "@/content/cambridge-tests/metadata";
import { KIDS_HOME } from "@/lib/kids";
import type { CambridgeLevel } from "@/content/cambridge-tests/types";
import { t } from "@/lib/i18n";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { LEVEL_CONTRAST } from "@/content/cambridge-tests/contrast";

const levelName = (id: CambridgeLevel) => LEVELS.find((l) => l.id === id)?.name ?? id;

/**
 * ESOL "Ekle": adds a whole level and opens Çocuk Alanı. Without an Gold an account holds one
 * level, so adding a second one opens a pop-up offering the next level instead.
 */
export function EsolAddButton({ level, name, added, compact = false }: { level: CambridgeLevel; name: string; colour: string; added: boolean; compact?: boolean }) {
  const locale = useLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const router = useRouter();
  const [pending, start] = useTransition();
  const [choice, setChoice] = useState<Extract<EsolAddResult, { status: "one-level" }> | null>(null);
  const [swap, setSwap] = useState<Extract<EsolAddResult, { status: "other-exam" }> | null>(null);
  const [error, setError] = useState<string | null>(null);
  const yesRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!choice) return;
    yesRef.current?.focus();
    const close = (e: KeyboardEvent) => e.key === "Escape" && setChoice(null);
    document.addEventListener("keydown", close);
    return () => document.removeEventListener("keydown", close);
  }, [choice]);

  const handle = (r: EsolAddResult) => {
    if (r.status === "signIn" || r.status === "choosePlan") router.push(r.href);
    else if (r.status === "one-level") setChoice(r);
    else if (r.status === "other-exam") setSwap(r);
    else setError(r.message);
  };

  if (added) {
    return (
      <Link href={KIDS_HOME} aria-label={L(`${name}: Çocuk Alanı’nda aç`, `${name}: open in the Kids’ Area`)} className={`inline-flex items-center justify-center gap-1.5 rounded-full py-2.5 text-sm font-black text-white ${compact ? "min-h-11 px-2" : "px-5"}`} style={{ background: LEVEL_CONTRAST[level].fill }}>
        {!compact && <Check size={16} aria-hidden="true" />} {compact ? L("Aç", "Open") : L("Eklendi · Aç", "Added · Open")} <ArrowRight size={16} aria-hidden="true" />
      </Link>
    );
  }

  return (
    <>
      <button
        type="button"
        disabled={pending}
        aria-label={L(`${name}: tüm testleri ekle`, `${name}: add all tests`)}
        onClick={() => start(async () => { setError(null); handle(await addEsolLevelAction(level)); })}
        className={`inline-flex items-center justify-center gap-1.5 rounded-full py-2.5 text-sm font-black text-white transition hover:brightness-95 disabled:opacity-60 ${compact ? "min-h-11 px-2" : "px-5"}`}
        style={{ background: LEVEL_CONTRAST[level].fill }}
      >
        <Plus size={16} aria-hidden="true" /> {pending ? L("Ekleniyor…", "Adding…") : L("Ekle", "Add")}
      </button>
      {error ? <span role="alert" className="mt-1 block text-xs font-semibold text-[color:var(--danger)]">{error}</span> : null}

      {swap ? (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-950/50 p-4" onClick={() => setSwap(null)}>
          <section role="dialog" aria-modal="true" aria-labelledby="esol-swap-title" className="w-full max-w-md rounded-3xl bg-[color:var(--surface)] p-6 text-left shadow-[0_24px_60px_rgba(15,23,42,.35)] sm:p-8" onClick={(e) => e.stopPropagation()}>
            <h2 id="esol-swap-title" className="text-xl font-black text-[color:var(--foreground)]">{L("Sınavını ESOL ile değiştirmek ister misin?", "Switch your exam to ESOL?")}</h2>
            <p className="mt-3 text-sm leading-6 text-[color:var(--muted)]">
              {locale === "en" ? <>Without Gold you can follow one exam. You are on <b>{swap.current}</b> now. If you add <b>{name}</b>, your exam becomes ESOL; your earlier results stay in your reports.</> : <>Gold olmadan bir sınav takip edebilirsin. Şu an <b>{swap.current}</b> sınavındasın. <b>{name}</b> eklersen sınavın ESOL olur; önceki sonuçların raporlarında kalır.</>}
            </p>
            <div className="mt-6 flex flex-col gap-2 sm:flex-row">
              <button type="button" disabled={pending} onClick={() => start(async () => handle(await switchToEsolLevelAction(swap.level)))} className="primary-button flex-1 justify-center">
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
      {choice ? (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-950/50 p-4" onClick={() => setChoice(null)}>
          <section role="dialog" aria-modal="true" aria-labelledby="esol-next-title" className="w-full max-w-md rounded-3xl bg-[color:var(--surface)] p-6 text-left shadow-[0_24px_60px_rgba(15,23,42,.35)] sm:p-8" onClick={(e) => e.stopPropagation()}>
            {choice.next ? (
              <>
                <h2 id="esol-next-title" className="text-xl font-black text-[color:var(--foreground)]">{L("Bir sonraki seviyeye geçmek ister misin?", "Move to the next level?")}</h2>
                <p className="mt-3 text-sm leading-6 text-[color:var(--muted)]">
                  {locale === "en" ? <>Without Gold your account can have one ESOL level at a time. You are on <b>{levelName(choice.current)}</b> now. If you move to <b>{levelName(choice.next)}</b>, the new level’s tests open in the Kids’ Area; your earlier results and shields stay in your reports.</> : <>Gold olmadan hesabında aynı anda bir ESOL seviyesi olabilir. Şu an <b>{levelName(choice.current)}</b> seviyesindesin. <b> {levelName(choice.next)}</b> seviyesine geçersen Çocuk Alanı’nda yeni seviyenin testleri açılır; önceki sonuçların ve kalkanların raporlarında kalır.</>}
                </p>
                <div className="mt-6 flex flex-col gap-2 sm:flex-row">
                  <button ref={yesRef} type="button" disabled={pending} onClick={() => start(async () => handle(await moveToNextEsolLevelAction()))} className="primary-button flex-1 justify-center">
                    {pending ? L("Ekleniyor…", "Adding…") : L(`Evet, ${levelName(choice.next)} ekle`, `Yes, add ${levelName(choice.next)}`)}
                  </button>
                  <button type="button" onClick={() => setChoice(null)} className="secondary-button flex-1 justify-center">{L("Hayır", "No")}</button>
                </div>
              </>
            ) : (
              <>
                <h2 id="esol-next-title" className="text-xl font-black text-[color:var(--foreground)]">{L("En üst seviyedesin", "You are on the top level")}</h2>
                <p className="mt-3 text-sm leading-6 text-[color:var(--muted)]">
                  {locale === "en" ? <>Your account has <b>{levelName(choice.current)}</b>, ESOL’s last level. Without Gold you can follow one level at a time.</> : <>Hesabında <b>{levelName(choice.current)}</b> var; bu, ESOL’ün son seviyesi. Gold olmadan aynı anda bir seviye takip edilebilir.</>}
                </p>
                <button ref={yesRef} type="button" onClick={() => setChoice(null)} className="primary-button mt-6 w-full justify-center">{L("Tamam", "OK")}</button>
              </>
            )}
            <Link href="/planlar#aile" className="mt-4 flex items-center justify-center gap-2 text-sm font-bold text-[color:var(--brand)] underline">
              <Users size={16} aria-hidden="true" /> {L("Gold ile birden fazla seviye ekle", "Add more than one level with Gold")}
            </Link>
          </section>
        </div>
      ) : null}
    </>
  );
}
