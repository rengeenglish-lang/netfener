import type { Metadata } from "next";
import { InstallSteps } from "@/components/pwa/InstallSteps";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return {
    title: t(locale, "Netfener uygulamasını yükle", "Install the Netfener app"),
    description: t(locale, "Netfener'i telefonuna ya da bilgisayarına uygulama olarak yükle ve bildirimleri aç.", "Install Netfener on your phone or computer as an app and turn on notifications."),
    alternates: { canonical: "/uygulama" },
  };
}

export default async function InstallPage() {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  return (
    <main className="mx-auto w-full max-w-2xl px-4 py-10 sm:py-14">
      <h1 className="text-3xl font-black">{L("Netfener'i uygulama olarak yükle", "Install Netfener as an app")}</h1>
      <p className="mt-2 text-[color:var(--muted)]">{L("İki adım: yükle, sonra bildirimleri aç. Uygulama mağazası gerekmez.", "Two steps: install, then turn on notifications. No app store needed.")}</p>
      <div className="mt-6"><InstallSteps /></div>
    </main>
  );
}
