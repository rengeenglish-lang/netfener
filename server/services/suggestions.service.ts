import "server-only";
import { db } from "@/server/db";
import { isOwner } from "@/lib/roles";
import { notify } from "@/server/services/notifications.service";

export const SUGGESTION_MIN = 5;
export const SUGGESTION_MAX = 3000;
/** Per sender per hour, so the inbox cannot be flooded. */
export const SUGGESTION_HOURLY_LIMIT = 5;

export class SuggestionError extends Error {}

/** Screenshots: at most this many per suggestion, each at most this big as uploaded. */
export const SCREENSHOT_MAX = 3;
export const SCREENSHOT_MAX_BYTES = 4_000_000;
/** A screenshot never stays longer than this; the hourly clean-up deletes it an hour early. */
export const SCREENSHOT_TTL_HOURS = 72;
const PURGE_AFTER_MS = (SCREENSHOT_TTL_HOURS - 1) * 3_600_000;

/** Re-encodes a screenshot (strips hidden metadata such as location, caps the size). */
async function processScreenshot(bytes: Uint8Array) {
  if (!bytes.byteLength || bytes.byteLength > SCREENSHOT_MAX_BYTES) throw new SuggestionError("Ekran görüntüsü en fazla 4 MB olabilir.");
  const sharp = (await import("sharp")).default;
  try {
    const out = await sharp(bytes, { limitInputPixels: 40_000_000 }).rotate().resize({ width: 1600, withoutEnlargement: true }).webp({ quality: 80 }).toBuffer({ resolveWithObject: true });
    return { mime: "image/webp", bytes: new Uint8Array(out.data), width: out.info.width, height: out.info.height };
  } catch {
    throw new SuggestionError("Bu dosya okunabilen bir görsel değil (PNG, JPG veya WebP kullan).");
  }
}

/** Deletes screenshots older than 71 hours, so none is kept past 72. Run hourly. */
export async function purgeOldSuggestionImages(now = new Date()) {
  const { count } = await db.suggestionImage.deleteMany({ where: { createdAt: { lt: new Date(now.getTime() - PURGE_AFTER_MS) } } });
  return count;
}

/** A screenshot for the Super Admin, unless it is past its 72 hours (even if the clean-up has not run). */
export async function suggestionImageFor(viewer: Sender, id: string, now = new Date()) {
  if (!isOwner(viewer.role)) return null;
  const image = await db.suggestionImage.findUnique({ where: { id }, select: { mime: true, bytes: true, createdAt: true } });
  if (!image || now.getTime() - image.createdAt.getTime() > SCREENSHOT_TTL_HOURS * 3_600_000) return null;
  return image;
}

type Sender = { id: string; role: string };

/** Saves a suggestion and tells every Super Admin. */
export async function sendSuggestion(sender: Sender, input: { body: string; page?: string | null; screenshots?: Uint8Array[] }) {
  const body = input.body.trim();
  if (body.length < SUGGESTION_MIN) throw new SuggestionError("Önerin çok kısa.");
  if (body.length > SUGGESTION_MAX) throw new SuggestionError("Önerin çok uzun.");
  const recent = await db.suggestion.count({ where: { userId: sender.id, createdAt: { gt: new Date(Date.now() - 3_600_000) } } });
  if (recent >= SUGGESTION_HOURLY_LIMIT) throw new SuggestionError("Bu saat içinde yeterince öneri gönderdin; biraz sonra tekrar dene.");
  const page = input.page && input.page.startsWith("/") ? input.page.slice(0, 300) : null;
  const shots = (input.screenshots ?? []).filter((b) => b.byteLength > 0);
  if (shots.length > SCREENSHOT_MAX) throw new SuggestionError(`En fazla ${SCREENSHOT_MAX} ekran görüntüsü ekleyebilirsin.`);
  const images = await Promise.all(shots.map(processScreenshot));
  const saved = await db.suggestion.create({ data: { userId: sender.id, role: sender.role as never, body, page, images: images.length ? { create: images } : undefined } });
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
    select: { id: true, role: true, body: true, page: true, readAt: true, createdAt: true, user: { select: { name: true, email: true } }, images: { select: { id: true, width: true, height: true, createdAt: true } } },
  });
}

export async function markSuggestionRead(viewer: Sender, id: string, read: boolean) {
  if (!isOwner(viewer.role)) throw new SuggestionError("Önerileri yalnızca süper yönetici görebilir.");
  await db.suggestion.updateMany({ where: { id }, data: { readAt: read ? new Date() : null } });
}
