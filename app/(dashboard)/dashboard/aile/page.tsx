import type { Metadata } from "next";
import Link from "next/link";
import { Users } from "lucide-react";
import { getAuthContext } from "@/server/auth/context";
import { familyOf } from "@/server/services/family.service";
import { AddFamilyMemberForm } from "@/components/family/AddFamilyMemberForm";
import { FamilyMemberCard } from "@/components/family/FamilyMemberCard";

export const metadata: Metadata = { title: "Aile üyeleri" };

export default async function FamilyPage() {
  const user = await getAuthContext();
  if (!user) return null;
  const family = await familyOf(user.id);
  if (!family) return null;
  const { me, owner, members, isOwner, plan, canAdd, slots } = family;

  return (
    <main className="space-y-6">
      <section className="dashboard-panel">
        <p className="eyebrow flex items-center gap-2"><Users size={15} aria-hidden="true" /> Family / Friends</p>
        <h1 className="page-title mt-2">Aile üyeleri</h1>
        <p className="page-copy mt-2">
          Her aile üyesinin kendi paneli olur: kendi testleri, sonuçları, kalkanları ve gelişim raporu. ESOL, IELTS, TOEFL, YDS ve YÖKDİL dahil
          tüm sınavlarda çalışır. Family / Friends kişi başına ücretlendirilir; her aile üyesi Premium planın tüm özelliklerini kullanır.
        </p>
        {plan ? (
          <p className="mt-3 text-sm font-semibold text-emerald-700">
            Family / Friends planın {plan.expiresAt.toLocaleDateString("tr-TR", { timeZone: "Europe/Istanbul" })} tarihine kadar aktif · {members.length}/{slots} aile üyesi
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
            <p className="text-sm font-semibold text-[color:var(--muted)]">Planındaki {slots} aile üyesi yerinin hepsi dolu. Yeni biri için Family / Friends planına kişi ekle ya da bir üyeyi kaldır.</p>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-[color:var(--muted)]">Aile üyesi eklemek için Family / Friends gerekir. Planı aldığında <b>Aile üyesi ekle</b> düğmesi burada görünür.</p>
              <Link href="/planlar#aile" className="primary-button">Family / Friends planını incele</Link>
            </div>
          )}
        </section>
      ) : (
        <p className="text-sm text-[color:var(--muted)]">Aile üyelerini ana hesap ({owner.name}) ekler ve kaldırır.</p>
      )}
    </main>
  );
}
