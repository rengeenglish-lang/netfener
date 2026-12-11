"use client";

import { useTransition } from "react";
import { archiveReadNotificationsAction, clearNotificationsAction, markAllNotificationsReadAction } from "@/app/actions/notifications";
import { t } from "@/lib/i18n";
import { useLocale } from "@/components/i18n/LocaleProvider";

export function NotificationBulkActions({ archived, hasUnread, hasRead, hasAny }: { archived: boolean; hasUnread: boolean; hasRead: boolean; hasAny: boolean }) {
  const locale = useLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const [pending, start] = useTransition();
  if (!hasAny) return null;
  const clear = () => {
    if (window.confirm(archived ? L("Arşivdeki tüm bildirimler silinsin mi?", "Delete all archived notifications?") : L("Gelen kutusundaki tüm bildirimler silinsin mi?", "Delete all notifications in your inbox?"))) start(() => clearNotificationsAction(archived));
  };
  return (
    <div className="flex flex-wrap items-center gap-2">
      {!archived && hasUnread ? (
        <button type="button" disabled={pending} onClick={() => start(() => markAllNotificationsReadAction())} className="ghost-button text-xs">{L("Tümünü tamamlandı yap", "Mark all as done")}</button>
      ) : null}
      {!archived && hasRead ? (
        <button type="button" disabled={pending} onClick={() => start(() => archiveReadNotificationsAction())} className="ghost-button text-xs">{L("Tamamlananları arşivle", "Archive completed")}</button>
      ) : null}
      <button type="button" disabled={pending} onClick={clear} className="ghost-button text-xs !text-rose-700">{archived ? L("Arşivi temizle", "Clear archive") : L("Tümünü temizle", "Clear all")}</button>
    </div>
  );
}
