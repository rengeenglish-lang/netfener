import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { LogOut, Monitor, Smartphone } from "lucide-react";
import { auth } from "@/auth";
import { getAuthContext } from "@/server/auth/context";
import { listAuthSessions } from "@/server/services/auth-sessions.service";
import { revokeDeviceAction, signOutEverywhereAction } from "@/app/actions/devices";
import { ConfirmSubmit } from "@/components/devices/ConfirmSubmit";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return { title: t(locale, "Cihazlarım", "My Devices") };
}

const dateFormatFor = (locale: "tr" | "en") => new Intl.DateTimeFormat(locale === "en" ? "en-GB" : "tr-TR", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Istanbul" });

/** The devices where this account is signed in, like the linked devices in WhatsApp. */
export default async function DevicesPage() {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const dateFormat = dateFormatFor(locale);
  const user = await getAuthContext();
  if (!user) redirect("/sign-in");
  const session = await auth();
  const devices = await listAuthSessions(user.id, session?.sid);

  return (
    <main className="mx-auto max-w-3xl space-y-6">
      <Link href="/dashboard/hesabim" className="text-sm font-bold underline">{L("← Hesabım", "← My account")}</Link>
      <section className="dashboard-panel">
        <p className="eyebrow">{L("Hesap güvenliği", "Account security")}</p>
        <h1 className="page-title mt-2">{L("Cihazlarım", "My devices")}</h1>
        <p className="mt-2 text-sm text-[color:var(--muted)]">
          {L("Bu hesapta oturum açık olan cihazlar. Tanımadığınız bir cihaz görürseniz o cihazdan çıkış yapın ve şifrenizi değiştirin.", "Devices signed in to this account. If you see a device you don't recognise, sign it out and change your password.")}
        </p>
      </section>

      <section className="dashboard-panel">
        <ul className="divide-y divide-[color:var(--border)]">
          {devices.map((device) => {
            const Icon = /iOS|Android/.test(device.deviceName) ? Smartphone : Monitor;
            return (
              <li key={device.id} className="flex flex-wrap items-center justify-between gap-3 py-4">
                <div className="flex items-center gap-3">
                  <Icon size={22} aria-hidden="true" className="text-[color:var(--muted)]" />
                  <div>
                    <p className="font-bold">
                      {device.deviceName}
                      {device.current ? <span className="ml-2 rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-bold text-emerald-800">{L("Bu cihaz", "This device")}</span> : null}
                    </p>
                    <p className="text-xs text-[color:var(--muted)]">
                      {L("Son etkinlik", "Last active")}: {dateFormat.format(device.lastSeenAt)} · {L("Giriş", "Signed in")}: {dateFormat.format(device.createdAt)}
                    </p>
                  </div>
                </div>
                {device.current ? null : (
                  <form action={revokeDeviceAction}>
                    <input type="hidden" name="id" value={device.id} />
                    <ConfirmSubmit message={L("Bu cihazdan çıkış yapılsın mı?", "Sign out of this device?")} className="secondary-button !min-h-9 !px-3 !py-1.5 text-sm">
                      <LogOut size={15} aria-hidden="true" /> {L("Çıkış yap", "Sign out")}
                    </ConfirmSubmit>
                  </form>
                )}
              </li>
            );
          })}
        </ul>
        {devices.length === 0 ? <p className="py-4 text-sm text-[color:var(--muted)]">{L("Açık cihaz bulunamadı.", "No signed-in devices found.")}</p> : null}
      </section>

      <section className="dashboard-panel">
        <h2 className="text-lg font-black">{L("Tüm cihazlardan çıkış", "Sign out everywhere")}</h2>
        <p className="mt-1 text-sm text-[color:var(--muted)]">{L("Bu hesabın bütün cihazlarından çıkış yapılır, bu cihaz dahil. Yeniden giriş yapmanız gerekir.", "Every device on this account is signed out, including this one. You'll need to sign in again.")}</p>
        <form action={signOutEverywhereAction} className="mt-4">
          <ConfirmSubmit message={L("Tüm cihazlardan çıkış yapılsın mı? Bu cihaz dahil her yerde oturum kapanacak.", "Sign out of all devices? You'll be signed out everywhere, including this device.")} className="primary-button">
            {L("Tüm cihazlardan çıkış yap", "Sign out of all devices")}
          </ConfirmSubmit>
        </form>
      </section>
    </main>
  );
}
