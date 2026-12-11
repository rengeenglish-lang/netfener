import type { Metadata } from "next";
import Link from "next/link";
import { CalendarClock, Mic, Video } from "lucide-react";
import { getAuthContext } from "@/server/auth/context";
import { getSpeakingClubRooms, speakingLevel } from "@/server/services/speaking-club.service";
import { CLUB_GROUPS, clubGroupName } from "@/lib/speaking-club";
import { hasSpeakingClubConsent } from "@/server/services/consent.service";
import { quota } from "@/server/services/plan-quotas.service";
import { SPEAKING_CLUB_CONSENT_TEXT, SPEAKING_CLUB_TERMS_HREF } from "@/lib/consent";
import { giveSpeakingClubConsentAction, withdrawSpeakingClubConsentAction } from "@/app/actions/speaking-club";
import { intlLocale, t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export const metadata: Metadata = { title: "Speaking Club" };

export default async function SpeakingClubPage({ searchParams }: { searchParams: Promise<{ sonuc?: string; onay?: string; durum?: string }> }) {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const user = await getAuthContext();
  if (!user) return null;
  const [{ sonuc, onay, durum }, level, { rooms, note }, consented, allowance] = await Promise.all([searchParams, speakingLevel(user.id), getSpeakingClubRooms(), hasSpeakingClubConsent(user.id), quota(user, "speakingClub")]);
  const room = level ? rooms.find((r) => r.key === level.group)! : null;

  return (
    <div className="mx-auto w-full max-w-3xl space-y-6 px-4 py-10 sm:px-6">
      <div>
        <p className="eyebrow">Speaking Club</p>
        <h1 className="page-title flex items-center gap-2"><Mic aria-hidden="true" /> Speaking Club</h1>
        <p className="page-copy">{L("Seviyene göre üç ayrı oda", "Three rooms by level")}: {CLUB_GROUPS.map((g) => `${g.name} (${g.bands})`).join(" · ")}.</p>
        <p className="mt-2 text-sm"><Link href={SPEAKING_CLUB_TERMS_HREF} className="font-bold underline">{L("Speaking Club Katılım Koşulları", "Speaking Club participation terms (in Turkish)")}</Link></p>
      </div>

      {!level ? (
        <section className="dashboard-panel space-y-3">
          <h2 className="text-lg font-extrabold">{L("Önce seviyeni öğrenelim", "First, let's find your level")}</h2>
          <p className="text-sm leading-6">
            {locale === "en" ? <>Before joining Speaking Club you need to take a short <strong>General English Level Test</strong>. It only places you <strong>in the right group</strong>: talking with students at your level is easier and more useful.</> : <>Speaking Club&apos;a katılmadan önce kısa bir <strong>Genel İngilizce Seviye Testi</strong> çözmen gerekiyor. Bu test yalnızca seni <strong>doğru gruba</strong> yerleştirmek için: aynı seviyedeki öğrencilerle konuşmak hem daha rahat hem daha verimli.</>}
          </p>
          <Link href="/dashboard/speaking-club/seviye-testi" className="primary-button">{L("Seviye testine başla (30 soru, ~10 dk)", "Start the level test (30 questions, ~10 min)")}</Link>
        </section>
      ) : (
        <section className="dashboard-panel space-y-4">
          {sonuc ? <p className="rounded-xl bg-emerald-50 p-3 text-sm font-bold text-emerald-900">{L("Test tamamlandı! Seviyen", "Test complete! Your level is")} {level.cefr}.</p> : null}
          <div>
            <p className="text-sm text-[color:var(--muted)]">Senin grubun</p>
            <p className="text-3xl font-black text-[color:var(--brand)]">{clubGroupName(level.group)}</p>
            <p className="text-sm text-[color:var(--muted)]">
              {L("Seviye", "Level")}: {level.cefr} ({level.source === "PLACEMENT" ? L("Genel İngilizce Seviye Testi", "General English Level Test") : L("seviye tespit sonucun", "your placement result")}, {level.at.toLocaleDateString(intlLocale(locale))})
            </p>
          </div>
          {room?.schedule ? <p className="flex items-center gap-2 rounded-xl bg-[color:var(--brand-soft)] p-3 text-sm font-bold"><CalendarClock size={16} aria-hidden="true" /> {room.schedule}</p> : null}
          {note ? <p className="whitespace-pre-wrap text-sm leading-6">{note}</p> : null}
          {!allowance.included ? (
            <div className="space-y-3 rounded-2xl border border-[color:var(--border)] p-4">
              <p className="text-sm font-bold">{L("Speaking Club planına dahil değil", "Speaking Club is not in your plan")}</p>
              <p className="text-sm leading-6 text-[color:var(--muted)]">{L("Pro planında ayda 2, Premium ve Gold planlarında ayda 4 Speaking Club oturumu var.", "Pro includes 2 Speaking Club sessions a month; Premium and Gold include 4.")}</p>
              <Link href="/planlar" className="primary-button">{L("Planları incele", "See the plans")}</Link>
            </div>
          ) : !consented ? (
            <form action={giveSpeakingClubConsentAction} className="space-y-3 rounded-2xl border border-amber-200 bg-amber-50 p-4">
              <p className="text-sm font-bold text-amber-900">{L("Katılmadan önce koşulları onayla", "Accept the terms before joining")}</p>
              <p className="text-sm leading-6 text-amber-900">
                {L("Speaking Club oturumları kaydedilebilir ve Netfener'in sosyal medya hesaplarında paylaşılabilir. Bu, katılımın ana koşuludur.", "Speaking Club sessions may be recorded and shared on Netfener's social media accounts. This is the main condition of taking part.")}{" "}
                <Link href={SPEAKING_CLUB_TERMS_HREF} target="_blank" className="font-bold underline">{L("Koşulların tamamı", "Full terms")}</Link>
              </p>
              <label className="flex items-start gap-3 text-sm leading-6">
                <input type="checkbox" name="consent" required className="mt-1 size-4 shrink-0" />
                <span>{locale === "en" ? <span className="mb-1 block text-xs text-[color:var(--muted)]">The consent below is given in Turkish, the binding language. In short: you agree that sessions may be recorded and shared as described above.</span> : null}<span lang="tr">{SPEAKING_CLUB_CONSENT_TEXT}</span></span>
              </label>
              {onay === "eksik" ? <p role="alert" className="text-sm font-semibold text-[color:var(--danger)]">{L("Katılmak için kutuyu işaretlemelisin.", "Tick the box to join.")}</p> : null}
              <button type="submit" className="primary-button">{L("Onaylıyorum", "I agree")}</button>
            </form>
          ) : room?.url ? (
            <>
            <p className="text-sm font-semibold text-[color:var(--muted)]">
              {allowance.lifetime
                ? L(`Ücretsiz planda ${allowance.limit} Speaking Club oturumu hakkın var (${allowance.used} kullandın). Pro planında ayda 2, Premium planında ayda 4.`, `The free plan includes ${allowance.limit} Speaking Club sessions (you used ${allowance.used}). Pro has 2 a month, Premium 4.`)
                : L(`Bu ay ${allowance.used}/${allowance.unlimited ? "∞" : allowance.limit} oturum kullandın`, `You used ${allowance.used}/${allowance.unlimited ? "∞" : allowance.limit} sessions this month`)} · {L("aynı gün odaya tekrar girmek hakkından düşmez.", "rejoining the room on the same day doesn't use another session.")}
            </p>
            {durum === "hak" ? <p role="alert" className="rounded-xl bg-amber-50 p-3 text-sm font-bold text-amber-900">{allowance.lifetime ? L("Ücretsiz plandaki Speaking Club hakkını kullandın. Pro planında ayda 2, Premium planında ayda 4 oturum var.", "You have used the free plan's Speaking Club sessions. Pro has 2 sessions a month, Premium 4.") : L("Bu ayki Speaking Club hakkını kullandın. Yeni ay başında yenilenir; Premium planında ayda 4 oturum var.", "You have used this month's Speaking Club sessions. They renew at the start of the month; Premium has 4 a month.")}</p> : null}
            {allowance.remaining > 0 || durum !== "hak" ? <a href="/dashboard/speaking-club/katil" target="_blank" rel="noopener noreferrer" className="primary-button"><Video size={18} aria-hidden="true" /> {locale === "en" ? `Join the ${clubGroupName(level.group)} room` : `${clubGroupName(level.group)} odasına katıl`}</a> : null}
            </>
          ) : (
            <p className="rounded-xl border border-[color:var(--border)] p-3 text-sm text-[color:var(--muted)]">{L("Grubunun oturum bağlantısı yakında burada olacak.", "Your group's session link will be here soon.")}</p>
          )}
          {consented ? (
            <form action={withdrawSpeakingClubConsentAction}>
              <p className="text-xs text-[color:var(--muted)]">
                {L("Kayıt ve paylaşım iznini verdin.", "You gave permission for recording and sharing.")}{" "}
                <button type="submit" className="underline">{L("Rızamı geri çek", "Withdraw my consent")}</button> {L("(Speaking Club katılımın sona erer.)", "(This ends your Speaking Club participation.)")}
              </p>
            </form>
          ) : null}
          <p className="text-xs text-[color:var(--muted)]">
            {L("Grubun sana uygun değil mi?", "Group not right for you?")} <Link href="/dashboard/speaking-club/seviye-testi" className="underline">{L("Testi yeniden çöz", "Retake the test")}</Link>{L("; en son sonucun geçerlidir.", "; your latest result counts.")}
          </p>
        </section>
      )}
    </div>
  );
}
