import Link from "next/link";
import { UserPlus, Users } from "lucide-react";
import { familyOf } from "@/server/services/family.service";
import { FAMILY_HOME } from "@/lib/family";
import { switchProfileAction } from "@/app/actions/family";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

/** Dashboard home: once the Gold is paid, the owner sees their family and "Aile üyesi ekle". */
export async function FamilyStrip({ userId }: { userId: string }) {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const family = await familyOf(userId);
  if (!family?.isOwner || !family.plan) return null;
  const { members, canAdd, slots } = family;
  return (
    <section className="dashboard-panel mb-6 flex flex-wrap items-center justify-between gap-4" aria-labelledby="family-strip-title">
      <div>
        <p className="eyebrow flex items-center gap-2"><Users size={15} aria-hidden="true" /> Gold</p>
        <h2 id="family-strip-title" className="mt-1 text-lg font-black text-[color:var(--foreground)]">{L("Aile üyeleri", "Family members")} · {members.length}/{slots}</h2>
        <p className="text-sm text-[color:var(--muted)]">{L("Her üyenin kendi paneli ve gelişim raporu var.", "Each member has their own panel and progress report.")}</p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {members.map((m) => (
          <form key={m.id} action={switchProfileAction.bind(null, m.id)}>
            <button type="submit" className="secondary-button !min-h-10 !py-2">{m.name} paneli</button>
          </form>
        ))}
        {canAdd ? (
          <Link href={FAMILY_HOME} className="primary-button !min-h-10 !py-2"><UserPlus size={16} aria-hidden="true" /> {L("Aile üyesi ekle", "Add family member")}</Link>
        ) : null}
      </div>
    </section>
  );
}
