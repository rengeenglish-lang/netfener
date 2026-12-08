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

export const metadata: Metadata = { title: "Speaking Club" };

export default async function SpeakingClubPage({ searchParams }: { searchParams: Promise<{ sonuc?: string; onay?: string; durum?: string }> }) {
  const user = await getAuthContext();
  if (!user) return null;
  const [{ sonuc, onay, durum }, level, { rooms, note }, consented, allowance] = await Promise.all([searchParams, speakingLevel(user.id), getSpeakingClubRooms(), hasSpeakingClubConsent(user.id), quota(user, "speakingClub")]);
  const room = level ? rooms.find((r) => r.key === level.group)! : null;

  return (
    <div className="mx-auto w-full max-w-3xl space-y-6 px-4 py-10 sm:px-6">
      <div>
        <p className="eyebrow">Speaking Club</p>
        <h1 className="page-title flex items-center gap-2"><Mic aria-hidden="true" /> Speaking Club</h1>
        <p className="page-copy">Seviyene göre üç ayrı oda: {CLUB_GROUPS.map((g) => `${g.name} (${g.bands})`).join(" · ")}.</p>
        <p className="mt-2 text-sm"><Link href={SPEAKING_CLUB_TERMS_HREF} className="font-bold underline">Speaking Club Katılım Koşulları</Link></p>
      </div>

      {!level ? (
        <section className="dashboard-panel space-y-3">
          <h2 className="text-lg font-extrabold">Önce seviyeni öğrenelim</h2>
          <p className="text-sm leading-6">
            Speaking Club&apos;a katılmadan önce kısa bir <strong>Genel İngilizce Seviye Testi</strong> çözmen gerekiyor. Bu test yalnızca
            seni <strong>doğru gruba</strong> yerleştirmek için: aynı seviyedeki öğrencilerle konuşmak hem daha rahat hem daha verimli.
          </p>
          <Link href="/dashboard/speaking-club/seviye-testi" className="primary-button">Seviye testine başla (30 soru, ~10 dk)</Link>
        </section>
      ) : (
        <section className="dashboard-panel space-y-4">
          {sonuc ? <p className="rounded-xl bg-emerald-50 p-3 text-sm font-bold text-emerald-900">Test tamamlandı! Seviyen {level.cefr}.</p> : null}
          <div>
            <p className="text-sm text-[color:var(--muted)]">Senin grubun</p>
            <p className="text-3xl font-black text-[color:var(--brand)]">{clubGroupName(level.group)}</p>
            <p className="text-sm text-[color:var(--muted)]">
              Seviye: {level.cefr} ({level.source === "PLACEMENT" ? "Genel İngilizce Seviye Testi" : "seviye tespit sonucun"}, {level.at.toLocaleDateString("tr-TR")})
            </p>
          </div>
          {room?.schedule ? <p className="flex items-center gap-2 rounded-xl bg-[color:var(--brand-soft)] p-3 text-sm font-bold"><CalendarClock size={16} aria-hidden="true" /> {room.schedule}</p> : null}
          {note ? <p className="whitespace-pre-wrap text-sm leading-6">{note}</p> : null}
          {!allowance.included ? (
            <div className="space-y-3 rounded-2xl border border-[color:var(--border)] p-4">
              <p className="text-sm font-bold">Speaking Club planına dahil değil</p>
              <p className="text-sm leading-6 text-[color:var(--muted)]">Pro planında ayda 2, Premium ve Family / Friends planlarında ayda 4 Speaking Club oturumu var.</p>
              <Link href="/planlar" className="primary-button">Planları incele</Link>
            </div>
          ) : !consented ? (
            <form action={giveSpeakingClubConsentAction} className="space-y-3 rounded-2xl border border-amber-200 bg-amber-50 p-4">
              <p className="text-sm font-bold text-amber-900">Katılmadan önce koşulları onayla</p>
              <p className="text-sm leading-6 text-amber-900">
                Speaking Club oturumları kaydedilebilir ve Netfener&apos;in sosyal medya hesaplarında paylaşılabilir. Bu, katılımın ana koşuludur.{" "}
                <Link href={SPEAKING_CLUB_TERMS_HREF} target="_blank" className="font-bold underline">Koşulların tamamı</Link>
              </p>
              <label className="flex items-start gap-3 text-sm leading-6">
                <input type="checkbox" name="consent" required className="mt-1 size-4 shrink-0" />
                <span>{SPEAKING_CLUB_CONSENT_TEXT}</span>
              </label>
              {onay === "eksik" ? <p role="alert" className="text-sm font-semibold text-[color:var(--danger)]">Katılmak için kutuyu işaretlemelisin.</p> : null}
              <button type="submit" className="primary-button">Onaylıyorum</button>
            </form>
          ) : room?.url ? (
            <>
            <p className="text-sm font-semibold text-[color:var(--muted)]">
              {allowance.lifetime
                ? `Ücretsiz planda ${allowance.limit} Speaking Club oturumu hakkın var (${allowance.used} kullandın). Pro planında ayda 2, Premium planında ayda 4.`
                : `Bu ay ${allowance.used}/${allowance.unlimited ? "∞" : allowance.limit} oturum kullandın`} · aynı gün odaya tekrar girmek hakkından düşmez.
            </p>
            {durum === "hak" ? <p role="alert" className="rounded-xl bg-amber-50 p-3 text-sm font-bold text-amber-900">{allowance.lifetime ? "Ücretsiz plandaki Speaking Club hakkını kullandın. Pro planında ayda 2, Premium planında ayda 4 oturum var." : "Bu ayki Speaking Club hakkını kullandın. Yeni ay başında yenilenir; Premium planında ayda 4 oturum var."}</p> : null}
            {allowance.remaining > 0 || durum !== "hak" ? <a href="/dashboard/speaking-club/katil" target="_blank" rel="noopener noreferrer" className="primary-button"><Video size={18} aria-hidden="true" /> {clubGroupName(level.group)} odasına katıl</a> : null}
            </>
          ) : (
            <p className="rounded-xl border border-[color:var(--border)] p-3 text-sm text-[color:var(--muted)]">Grubunun oturum bağlantısı yakında burada olacak.</p>
          )}
          {consented ? (
            <form action={withdrawSpeakingClubConsentAction}>
              <p className="text-xs text-[color:var(--muted)]">
                Kayıt ve paylaşım iznini verdin.{" "}
                <button type="submit" className="underline">Rızamı geri çek</button> (Speaking Club katılımın sona erer.)
              </p>
            </form>
          ) : null}
          <p className="text-xs text-[color:var(--muted)]">
            Grubun sana uygun değil mi? <Link href="/dashboard/speaking-club/seviye-testi" className="underline">Testi yeniden çöz</Link>; en son sonucun geçerlidir.
          </p>
        </section>
      )}
    </div>
  );
}
