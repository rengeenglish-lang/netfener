import "server-only";
import { db } from "@/server/db";
import { isOwner } from "@/lib/roles";
import { notify } from "@/server/services/notifications.service";

export const SUGGESTION_MIN = 5;
export const SUGGESTION_MAX = 3000;
/** Per sender per hour, so the inbox cannot be flooded. */
export const SUGGESTION_HOURLY_LIMIT = 5;

export class SuggestionError extends Error {}

type Sender = { id: string; role: string };

/** Saves a suggestion and tells every Super Admin. */
export async function sendSuggestion(sender: Sender, input: { body: string; page?: string | null }) {
  const body = input.body.trim();
  if (body.length < SUGGESTION_MIN) throw new SuggestionError("Önerin çok kısa.");
  if (body.length > SUGGESTION_MAX) throw new SuggestionError("Önerin çok uzun.");
  const recent = await db.suggestion.count({ where: { userId: sender.id, createdAt: { gt: new Date(Date.now() - 3_600_000) } } });
  if (recent >= SUGGESTION_HOURLY_LIMIT) throw new SuggestionError("Bu saat içinde yeterince öneri gönderdin; biraz sonra tekrar dene.");
  const page = input.page && input.page.startsWith("/") ? input.page.slice(0, 300) : null;
  const saved = await db.suggestion.create({ data: { userId: sender.id, role: sender.role as never, body, page } });
  const owners = await db.user.findMany({ where: { role: "SUPER_ADMIN", isActive: true }, select: { id: true } });
  for (const owner of owners) {
    await notify(owner.id, { category: "ADMIN", title: "Yeni öneri", body: body.slice(0, 140), href: "/admin/oneriler", key: `suggestion:${saved.id}` }).catch(() => undefined);
  }
  return saved.id;
}

export async function listSuggestions(viewer: Sender, opts: { unreadOnly?: boolean } = {}) {
  if (!isOwner(viewer.role)) throw new SuggestionError("Önerileri yalnızca süper yönetici görebilir.");
  return db.suggestion.findMany({
    where: opts.unreadOnly ? { readAt: null } : {},
    orderBy: { createdAt: "desc" },
    take: 300,
    select: { id: true, role: true, body: true, page: true, readAt: true, createdAt: true, user: { select: { name: true, email: true } } },
  });
}

export async function markSuggestionRead(viewer: Sender, id: string, read: boolean) {
  if (!isOwner(viewer.role)) throw new SuggestionError("Önerileri yalnızca süper yönetici görebilir.");
  await db.suggestion.updateMany({ where: { id }, data: { readAt: read ? new Date() : null } });
}
