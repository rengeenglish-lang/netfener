import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { LogOut, Monitor, Smartphone } from "lucide-react";
import { auth } from "@/auth";
import { getAuthContext } from "@/server/auth/context";
import { listAuthSessions } from "@/server/services/auth-sessions.service";
import { revokeDeviceAction, signOutEverywhereAction } from "@/app/actions/devices";
import { ConfirmSubmit } from "@/components/devices/ConfirmSubmit";

export const metadata: Metadata = { title: "Cihazlarım" };

const dateFormat = new Intl.DateTimeFormat("tr-TR", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Istanbul" });

/** The devices where this account is signed in, like the linked devices in WhatsApp. */
export default async function DevicesPage() {
  const user = await getAuthContext();
  if (!user) redirect("/sign-in");
  const session = await auth();
  const devices = await listAuthSessions(user.id, session?.sid);

  return (
    <main className="mx-auto max-w-3xl space-y-6">
      <Link href="/dashboard/hesabim" className="text-sm font-bold underline">← Hesabım</Link>
      <section className="dashboard-panel">
        <p className="eyebrow">Hesap güvenliği</p>
        <h1 className="page-title mt-2">Cihazlarım</h1>
        <p className="mt-2 text-sm text-[color:var(--muted)]">
          Bu hesapta oturum açık olan cihazlar. Tanımadığınız bir cihaz görürseniz o cihazdan çıkış yapın ve şifrenizi değiştirin.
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
                      {device.current ? <span className="ml-2 rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-bold text-emerald-800">Bu cihaz</span> : null}
                    </p>
                    <p className="text-xs text-[color:var(--muted)]">
                      Son etkinlik: {dateFormat.format(device.lastSeenAt)} · Giriş: {dateFormat.format(device.createdAt)}
                    </p>
                  </div>
                </div>
                {device.current ? null : (
                  <form action={revokeDeviceAction}>
                    <input type="hidden" name="id" value={device.id} />
                    <ConfirmSubmit message="Bu cihazdan çıkış yapılsın mı?" className="secondary-button !min-h-9 !px-3 !py-1.5 text-sm">
                      <LogOut size={15} aria-hidden="true" /> Çıkış yap
                    </ConfirmSubmit>
                  </form>
                )}
              </li>
            );
          })}
        </ul>
        {devices.length === 0 ? <p className="py-4 text-sm text-[color:var(--muted)]">Açık cihaz bulunamadı.</p> : null}
      </section>

      <section className="dashboard-panel">
        <h2 className="text-lg font-black">Tüm cihazlardan çıkış</h2>
        <p className="mt-1 text-sm text-[color:var(--muted)]">Bu hesabın bütün cihazlarından çıkış yapılır, bu cihaz dahil. Yeniden giriş yapmanız gerekir.</p>
        <form action={signOutEverywhereAction} className="mt-4">
          <ConfirmSubmit message="Tüm cihazlardan çıkış yapılsın mı? Bu cihaz dahil her yerde oturum kapanacak." className="primary-button">
            Tüm cihazlardan çıkış yap
          </ConfirmSubmit>
        </form>
      </section>
    </main>
  );
}
