import type { Metadata } from "next";
import { getAuthContext } from "@/server/auth/context";
import { AccountHeader } from "@/components/dashboard/AccountHeader";
import { AccountTabs } from "@/components/dashboard/AccountTabs";
import { ProfileForm } from "@/components/dashboard/ProfileForm";
import { PasswordForm } from "@/components/dashboard/PasswordForm";
import { MarketingPreferencesForm } from "@/components/consent/MarketingPreferencesForm";
import { db } from "@/server/db";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return { title: t(locale, "Hesabım", "My Account") };
}

export default async function ProfilePage() {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const user = await getAuthContext();
  if (!user) return null;
  const prefs = await db.user.findUnique({ where: { id: user.id }, select: { marketingEmail: true, marketingSms: true, marketingPhone: true, adminManaged: true } });
  const codeAccount = Boolean(prefs?.adminManaged);

  return (
    <div>
      <AccountHeader name={user.name} email={codeAccount ? L("Kodla giriş yapan hesap", "Signs in with a code") : user.email} activeTabLabel={L("Hesabım", "My account")} />
      <AccountTabs active="Hesabım" />

      <div className="mt-8">
        <h1 className="page-title text-center sm:text-3xl">{L("Hesap Bilgilerim", "Account details")}</h1>
        <p className="mx-auto mt-3 max-w-xl text-center text-sm text-[color:var(--muted)]">
          {L("Hesabınıza ait isim, soy isim ve şifre gibi bilgileri bu sayfadan güncelleyebilirsiniz.", "Update your name, surname, password and other account details on this page.")}
        </p>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <ProfileForm
          name={user.name}
          phone={user.phone ?? ""}
          nationalId={user.nationalId ?? ""}
          birthDate={user.birthDate ? user.birthDate.toISOString().slice(0, 10) : ""}
          occupation={user.occupation ?? ""}
          educationLevel={user.educationLevel ?? ""}
        />
        {codeAccount ? (
          <section className="dashboard-panel">
            <h2 className="section-title text-lg">{L("Oturum Ayarları", "Sign-in settings")}</h2>
            <p className="mt-2 text-sm text-[color:var(--muted)]">{L("Bu hesaba yöneticinin verdiği giriş koduyla girilir. Kodunu kaybettiysen ya da değiştirmen gerekiyorsa yöneticine başvur; kodu yalnızca yönetici değiştirebilir.", "You sign in to this account with the code from your admin. If you lost your code or need a new one, ask your admin: only an admin can change it.")}</p>
          </section>
        ) : <PasswordForm />}
        <MarketingPreferencesForm values={prefs ?? { marketingEmail: false, marketingSms: false, marketingPhone: false }} />
      </div>
    </div>
  );
}
