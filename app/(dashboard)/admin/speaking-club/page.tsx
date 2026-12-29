import { isAdmin } from "@/lib/roles";
import type { Metadata } from "next";
import { forbidden, redirect } from "next/navigation";
import { getAuthContext } from "@/server/auth/context";
import { getSpeakingClubRooms, speakingClubGroupCounts } from "@/server/services/speaking-club.service";
import { SpeakingClubForm } from "@/components/admin/SpeakingClubForm";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export const metadata: Metadata = { title: "Speaking Club", robots: { index: false, follow: false } };

export default async function AdminSpeakingClubPage() {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const actor = await getAuthContext();
  if (!actor) redirect("/sign-in");
  if (!isAdmin(actor.role)) forbidden();
  const [{ rooms, note }, counts] = await Promise.all([getSpeakingClubRooms(), speakingClubGroupCounts()]);
  return (
    <div>
      <p className="eyebrow">{L("Yönetim", "Admin")}</p>
      <h1 className="page-title">Speaking Club</h1>
      <p className="page-copy">
        {L("Öğrenciler seviyelerine göre üç odaya ayrılır. “Speaking Club’a Katıl” butonu, seviyesi bilinen öğrenciyi kendi odasına yönlendirir; seviyesi bilinmeyen öğrenciden önce Genel İngilizce Seviye Testi’ni çözmesi istenir.", "Students are split into three rooms by level. The “Join Speaking Club” button sends a student whose level is known to their own room; a student whose level isn’t known is first asked to take the General English Placement Test.")}
      </p>
      <div className="mt-8">
        <SpeakingClubForm rooms={rooms} note={note} counts={counts} />
      </div>
    </div>
  );
}
