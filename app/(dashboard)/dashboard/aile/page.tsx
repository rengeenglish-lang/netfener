import type { Metadata } from "next";
import Link from "next/link";
import { Users } from "lucide-react";
import { getAuthContext } from "@/server/auth/context";
import { familyOf } from "@/server/services/family.service";
import { AddFamilyMemberForm } from "@/components/family/AddFamilyMemberForm";
import { FamilyMemberCard } from "@/components/family/FamilyMemberCard";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return { title: t(locale, "Aile üyeleri", "Family members") };
}

export default async function FamilyPage() {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const user = await getAuthContext();
  if (!user) return null;
  const family = await familyOf(user.id);
  if (!family) return null;
  const { me, owner, members, isOwner, plan, canAdd, slots } = family;

  return (
    <main className="space-y-6">
      <section className="dashboard-panel">
        <p className="eyebrow flex items-center gap-2"><Users size={15} aria-hidden="true" /> Gold</p>
        <h1 className="page-title mt-2">{L("Aile üyeleri", "Family members")}</h1>
        <p className="page-copy mt-2">
          {L("Her aile üyesinin kendi paneli olur: kendi testleri, sonuçları, kalkanları ve gelişim raporu. ESOL, IELTS, TOEFL, YDS ve YÖKDİL dahil tüm sınavlarda çalışır. Gold kişi başına ücretlendirilir; her aile üyesi Premium planın tüm özelliklerini kullanır.", "Each family member gets their own panel: their own tests, results, shields and progress report. It works for every exam, including ESOL, IELTS, TOEFL, YDS and YÖKDİL. Gold is priced per person; each family member gets every Premium feature.")}
        </p>
        {plan ? (
          <p className="mt-3 text-sm font-semibold text-emerald-700">
            {locale === "en" ? <>Your Gold plan is active until {plan.expiresAt.toLocaleDateString("en-GB", { timeZone: "Europe/Istanbul" })} · {members.length}/{slots} family members</> : <>Gold planın {plan.expiresAt.toLocaleDateString("tr-TR", { timeZone: "Europe/Istanbul" })} tarihine kadar aktif · {members.length}/{slots} aile üyesi</>}
          </p>
        ) : null}
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <FamilyMemberCard id={owner.id} name={owner.name} index={0} current={me.id === owner.id} label="Ana hesap" />
        {members.map((m, i) => (
          <FamilyMemberCard key={m.id} id={m.id} name={m.name} index={i + 1} current={me.id === m.id} removable={isOwner} />
        ))}
      </section>

      {isOwner ? (
        <section className="dashboard-panel">
          {canAdd ? (
            <AddFamilyMemberForm remaining={slots - members.length} />
          ) : plan ? (
            <p className="text-sm font-semibold text-[color:var(--muted)]">{locale === "en" ? <>All {slots} family member places in your plan are taken. Add a person to your Gold plan or remove a member to make room.</> : <>Planındaki {slots} aile üyesi yerinin hepsi dolu. Yeni biri için Gold planına kişi ekle ya da bir üyeyi kaldır.</>}</p>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-[color:var(--muted)]">{locale === "en" ? <>You need Gold to add family members. Once you have the plan, the <b>Add family member</b> button appears here.</> : <>Aile üyesi eklemek için Gold gerekir. Planı aldığında <b>Aile üyesi ekle</b> düğmesi burada görünür.</>}</p>
              <Link href="/planlar#aile" className="primary-button">{L("Gold planını incele", "See the Gold plan")}</Link>
            </div>
          )}
        </section>
      ) : (
        <p className="text-sm text-[color:var(--muted)]">{locale === "en" ? <>The main account ({owner.name}) adds and removes family members.</> : <>Aile üyelerini ana hesap ({owner.name}) ekler ve kaldırır.</>}</p>
      )}
    </main>
  );
}
