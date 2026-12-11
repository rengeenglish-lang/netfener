import type { Metadata } from "next";
import Link from "next/link";
import { getAuthContext } from "@/server/auth/context";
import { NOTIFICATION_RETENTION_DAYS, listNotificationsForUser } from "@/server/services/notifications.service";
import { AccountHeader } from "@/components/dashboard/AccountHeader";
import { AccountTabs } from "@/components/dashboard/AccountTabs";
import { NotificationRow } from "@/components/dashboard/NotificationRow";
import { NotificationBulkActions } from "@/components/dashboard/NotificationBulkActions";
import { PushToggle } from "@/components/push/PushToggle";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return { title: t(locale, "Bildirimlerim", "My Notifications") };
}

export default async function NotificationsPage({ searchParams }: { searchParams: Promise<{ arsiv?: string }> }) {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const user = await getAuthContext();
  if (!user) return null;
  const archived = (await searchParams).arsiv === "1";

  const notifications = await listNotificationsForUser(user.id, { archived });
  const tab = (active: boolean) =>
    `rounded-full px-3 py-1.5 text-sm font-bold transition ${active ? "bg-[color:var(--brand)] text-white" : "text-[color:var(--muted)] hover:bg-[color:var(--canvas)]"}`;

  return (
    <div>
      <AccountHeader name={user.name} email={user.email} activeTabLabel={L("Bildirim Ayarlarım", "Notification settings")} />
      <AccountTabs active="Bildirim Ayarlarım" />

      <div className="mt-8">
        <PushToggle />
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1">
          <Link href="/dashboard/notifications" className={tab(!archived)}>{L("Gelen", "Inbox")}</Link>
          <Link href="/dashboard/notifications?arsiv=1" className={tab(archived)}>{L("Arşiv", "Archive")}</Link>
        </div>
        <NotificationBulkActions
          archived={archived}
          hasAny={notifications.length > 0}
          hasUnread={notifications.some((n) => !n.isRead)}
          hasRead={notifications.some((n) => n.isRead)}
        />
      </div>

      {notifications.length ? (
        <ul className="mt-4 divide-y divide-[color:var(--border)] rounded-2xl border border-[color:var(--border)] bg-white">
          {notifications.map((n) => (
            <NotificationRow
              key={n.id}
              id={n.id}
              category={n.category}
              title={n.title}
              body={n.body}
              href={n.href}
              isRead={n.isRead}
              archived={archived}
              createdAt={n.createdAt.toISOString()}
            />
          ))}
        </ul>
      ) : (
        <div className="mt-4 rounded-2xl border border-dashed border-[color:var(--border-strong)] px-5 py-10 text-center">
          <p className="font-bold text-[color:var(--foreground)]">{archived ? L("Arşivin boş", "Your archive is empty") : L("Yeni bildirimin yok", "No new notifications")}</p>
          <p className="mt-2 text-sm text-[color:var(--muted)]">
            {archived
              ? L("Arşivlediğin bildirimler burada durur.", "Notifications you archive stay here.")
              : L("Siparişlerin, canlı derslerin, koçluk hatırlatmaların ve mesajların burada görünür.", "Your orders, live lessons, coaching reminders and messages appear here.")}
          </p>
        </div>
      )}
      <p className="mt-4 text-xs text-[color:var(--muted)]">
        {L("Aynı konudaki yeni bir bildirim eskisinin yerini alır. Sipariş bildirimleri dışındakiler", "A new notification on the same subject replaces the old one. Apart from order notifications, they are deleted automatically after")} {NOTIFICATION_RETENTION_DAYS} {L("gün sonra otomatik silinir.", "days.")}
      </p>
    </div>
  );
}
