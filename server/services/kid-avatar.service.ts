import "server-only";
import sharp from "sharp";
import { db } from "@/server/db";

export const AVATAR_MAX_BYTES = 900_000;
const ACCEPTED = new Set(["image/jpeg", "image/png", "image/webp"]);

/**
 * Stores a child's own avatar. Whatever arrives is decoded and re-encoded as a 256×256 WebP, which also drops
 * any photo metadata (camera, location). Anything that is not a readable JPEG/PNG/WebP image is refused.
 */
export async function setKidAvatar(userId: string, file: File) {
  if (!ACCEPTED.has(file.type)) throw new Error("Sadece JPG, PNG ya da WebP resim yükleyebilirsin.");
  if (file.size > AVATAR_MAX_BYTES) throw new Error("Resim çok büyük.");
  let image: Buffer;
  try {
    image = await sharp(Buffer.from(await file.arrayBuffer()), { limitInputPixels: 40_000_000 })
      .rotate()
      .resize(256, 256, { fit: "cover", position: "attention" })
      .webp({ quality: 80 })
      .toBuffer();
  } catch {
    throw new Error("Bu resim açılamadı. Başka bir resim dene.");
  }
  const bytes = new Uint8Array(image);
  await db.kidAvatar.upsert({ where: { userId }, update: { image: bytes }, create: { userId, image: bytes } });
}

export function removeKidAvatar(userId: string) {
  return db.kidAvatar.deleteMany({ where: { userId } });
}

/** The child's avatar as a data URL for the page, or null to show the default character. */
export async function kidAvatarDataUrl(userId: string): Promise<string | null> {
  const row = await db.kidAvatar.findUnique({ where: { userId }, select: { image: true } });
  return row ? `data:image/webp;base64,${Buffer.from(row.image).toString("base64")}` : null;
}
