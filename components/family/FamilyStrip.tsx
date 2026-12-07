import Link from "next/link";
import { UserPlus, Users } from "lucide-react";
import { familyOf } from "@/server/services/family.service";
import { FAMILY_HOME, FAMILY_MEMBER_LIMIT } from "@/lib/family";
import { switchProfileAction } from "@/app/actions/family";

/** Dashboard home: once the Aile planı is paid, the owner sees their family and "Aile üyesi ekle". */
export async function FamilyStrip({ userId }: { userId: string }) {
  const family = await familyOf(userId);
  if (!family?.isOwner || !family.plan) return null;
  const { members, canAdd } = family;
  return (
    <section className="dashboard-panel mb-6 flex flex-wrap items-center justify-between gap-4" aria-labelledby="family-strip-title">
      <div>
        <p className="eyebrow flex items-center gap-2"><Users size={15} aria-hidden="true" /> Aile planı</p>
        <h2 id="family-strip-title" className="mt-1 text-lg font-black text-[color:var(--foreground)]">Aile üyeleri · {members.length}/{FAMILY_MEMBER_LIMIT}</h2>
        <p className="text-sm text-[color:var(--muted)]">Her üyenin kendi paneli ve gelişim raporu var.</p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {members.map((m) => (
          <form key={m.id} action={switchProfileAction.bind(null, m.id)}>
            <button type="submit" className="secondary-button !min-h-10 !py-2">{m.name} paneli</button>
          </form>
        ))}
        {canAdd ? (
          <Link href={FAMILY_HOME} className="primary-button !min-h-10 !py-2"><UserPlus size={16} aria-hidden="true" /> Aile üyesi ekle</Link>
        ) : null}
      </div>
    </section>
  );
}
