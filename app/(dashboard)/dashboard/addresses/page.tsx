import type { Metadata } from "next";
import { getAuthContext } from "@/server/auth/context";
import { AccountHeader } from "@/components/dashboard/AccountHeader";
import { AccountTabs } from "@/components/dashboard/AccountTabs";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return { title: t(locale, "Adreslerim", "My Addresses") };
}

export default async function AddressesPage() {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const user = await getAuthContext();
  if (!user) return null;

  return (
    <div>
      <AccountHeader name={user.name} email={user.email} activeTabLabel={L("Adreslerim", "My addresses")} />
      <AccountTabs active="Adreslerim" />
      <div className="mt-8 rounded-2xl border border-dashed border-[color:var(--border-strong)] px-5 py-10 text-center">
        <p className="font-bold text-[color:var(--foreground)]">{L("Adreslerim yakında burada olacak", "Your addresses will be here soon")}</p>
        <p className="mt-2 text-sm text-[color:var(--muted)]">{L("Fatura ve teslimat adreslerinizi yönetebileceğiniz bu bölüm çok yakında yayında.", "This section, where you can manage your billing and delivery addresses, is coming very soon.")}</p>
      </div>
    </div>
  );
}
