import Link from "next/link";
import { ArrowUpRight, Users } from "lucide-react";
import { getActivePlan, getFamilyPlan } from "@/server/services/plans.service";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

/**
 * The dashboards' upgrade button: Ücretsiz → "Pro'ya yükselt", Pro → "Premium'a yükselt",
 * Premium → "Gold ile tasarruf et · aile ve arkadaşlar". Hidden on Gold, for family member profiles
 * and for staff.
 */
export async function UpgradeButton({ user, className = "" }: { user: { id: string; role: string; familyOwnerId?: string | null }; className?: string }) {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  if (user.role !== "STUDENT" || user.familyOwnerId) return null;
  const [plan, family] = await Promise.all([getActivePlan(user.id), getFamilyPlan(user.id)]);
  if (family) return null;
  const offer =
    plan?.tier === "UZMAN"
      ? { label: L("Gold ile tasarruf et · aile ve arkadaşlar", "Save with Gold · family and friends"), href: "/planlar#aile", family: true }
      : plan?.tier === "CIRAK"
        ? { label: L("Premium'a yükselt", "Upgrade to Premium"), href: "/planlar#premium", family: false }
        : { label: L("Pro'ya yükselt", "Upgrade to Pro"), href: "/planlar#pro", family: false };
  return (
    <Link href={offer.href} className={`inline-flex items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-amber-400 to-amber-500 px-4 py-2 text-sm font-black text-amber-950 shadow-sm transition hover:brightness-105 ${className}`}>
      {offer.family ? <Users size={16} aria-hidden="true" /> : <ArrowUpRight size={16} aria-hidden="true" />} {offer.label}
    </Link>
  );
}
