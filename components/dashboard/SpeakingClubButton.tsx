"use client";
import Link from "next/link";
import { useRef } from "react";
import { CalendarClock, ClipboardCheck, Mic, Video, X } from "lucide-react";
import { t } from "@/lib/i18n";
import { useLocale } from "@/components/i18n/LocaleProvider";

export type SpeakingClubInfo = {
  note: string;
  /** Null until the learner's level is known; then their level room. */
  level: { cefr: string; groupName: string; url: string; schedule: string } | null;
  /** Accepted the Speaking Club conditions (recording and social-media sharing), which joining requires. */
  consented: boolean;
  /** The plan includes Speaking Club (Pro 2, Premium and Aile 4 sessions a month). */
  included: boolean;
};

/**
 * "Speaking Club'a Katıl": learners whose level is known see their level room (ELEMENTARY A,
 * INTERMEDIATE B or ADVANCED C); everyone else is asked to take the short general English test
 * first, which only exists to place them with learners at the same level.
 */
export function SpeakingClubButton({ club }: { club: SpeakingClubInfo }) {
  const locale = useLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const dialog = useRef<HTMLDialogElement>(null);
  const level = club.level;
  return (
    <>
      <button type="button" className="secondary-button shrink-0" onClick={() => dialog.current?.showModal()}>
        <Mic size={18} aria-hidden="true" /> {L("Speaking Club'a Katıl", "Join Speaking Club")}
      </button>
      <dialog
        ref={dialog}
        aria-labelledby="speaking-club-title"
        className="m-auto w-[min(92vw,28rem)] rounded-2xl border border-[color:var(--border)] bg-[color:var(--surface)] p-0 text-[color:var(--foreground)] shadow-2xl backdrop:bg-black/50"
        onClick={(e) => { if (e.target === dialog.current) dialog.current?.close(); }}
      >
        <form method="dialog" className="space-y-4 p-6">
          <div className="flex items-start justify-between gap-3">
            <h2 id="speaking-club-title" className="flex items-center gap-2 text-xl font-extrabold"><Mic size={20} className="text-[color:var(--accent)]" aria-hidden="true" /> Speaking Club</h2>
            <button type="submit" className="rounded-full p-1 text-[color:var(--muted)] hover:text-[color:var(--foreground)]" aria-label={L("Kapat", "Close")}><X size={18} aria-hidden="true" /></button>
          </div>
          {level ? (
            <>
              <div className="rounded-xl bg-[color:var(--brand-soft)] p-3">
                <p className="text-xs font-bold uppercase tracking-wide text-[color:var(--muted)]">{L("Senin grubun", "Your group")}</p>
                <p className="text-2xl font-black text-[color:var(--brand)]">{level.groupName}</p>
                <p className="text-xs text-[color:var(--muted)]">{L("Seviye", "Level")}: {level.cefr}</p>
              </div>
              {level.schedule ? <p className="flex items-center gap-2 text-sm font-bold"><CalendarClock size={16} aria-hidden="true" /> {level.schedule}</p> : null}
              {club.note ? <p className="whitespace-pre-wrap text-sm leading-6">{club.note}</p> : null}
              {!club.included ? (
                <Link href="/planlar" className="primary-button w-full justify-center" onClick={() => dialog.current?.close()}>
                  {L("Speaking Club planına dahil değil · Planlar", "Speaking Club is not in your plan · Plans")}
                </Link>
              ) : !club.consented ? (
                <Link href="/dashboard/speaking-club" className="primary-button w-full justify-center" onClick={() => dialog.current?.close()}>
                  {L("Katılım koşullarını onayla", "Accept the participation terms")}
                </Link>
              ) : level.url ? (
                <a href="/dashboard/speaking-club/katil" target="_blank" rel="noopener noreferrer" className="primary-button w-full justify-center" onClick={() => dialog.current?.close()}>
                  <Video size={18} aria-hidden="true" /> {locale === "en" ? `Join the ${level.groupName} room` : `${level.groupName} odasına katıl`}
                </a>
              ) : (
                <p className="rounded-xl border border-[color:var(--border)] p-3 text-sm text-[color:var(--muted)]">{L("Grubunun oturum bağlantısı yakında burada olacak.", "Your group's session link will be here soon.")}</p>
              )}
              <Link href="/dashboard/speaking-club" className="block text-center text-xs underline" onClick={() => dialog.current?.close()}>{L("Grup bilgilerim ve seviye testi", "My group details and level test")}</Link>
            </>
          ) : (
            <>
              <p className="text-sm leading-6">
                {locale === "en" ? <>In Speaking Club, students meet by level in the <strong>ELEMENTARY A</strong>, <strong>INTERMEDIATE B</strong> and <strong>ADVANCED C</strong> rooms.</> : <>Speaking Club&apos;da öğrenciler seviyelerine göre <strong>ELEMENTARY A</strong>, <strong>INTERMEDIATE B</strong> ve <strong>ADVANCED C</strong> odalarında buluşur.</>}
              </p>
              <p className="rounded-xl bg-amber-50 p-3 text-sm leading-6 text-amber-900">
                {locale === "en" ? <>We don&apos;t know your level yet. Before joining, take the short <strong>General English Level Test</strong>. It only places you <strong>in a group with students at your level</strong> — it is not graded.</> : <>Seviyeni henüz bilmiyoruz. Katılmadan önce kısa bir <strong>Genel İngilizce Seviye Testi</strong> çözmelisin. Bu test yalnızca seni<strong> seninle aynı seviyedeki öğrencilerle aynı gruba</strong> yerleştirmek için — not verilmez.</>}
              </p>
              <Link href="/dashboard/speaking-club/seviye-testi" className="primary-button w-full justify-center" onClick={() => dialog.current?.close()}>
                <ClipboardCheck size={18} aria-hidden="true" /> {L("Seviye testine başla (30 soru, ~10 dk)", "Start the level test (30 questions, ~10 min)")}
              </Link>
            </>
          )}
        </form>
      </dialog>
    </>
  );
}
