import { after, test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import sharp from "sharp";
import { db } from "../server/db";
import { kidAvatarDataUrl, removeKidAvatar, setKidAvatar } from "../server/services/kid-avatar.service";

const target = new URL(process.env.DATABASE_URL!);
if (!["localhost", "127.0.0.1"].includes(target.hostname) || !target.pathname.endsWith("_test")) throw new Error("Requires an isolated localhost *_test database");

const users: string[] = [];
after(async () => {
  await db.user.deleteMany({ where: { id: { in: users } } });
  await db.$disconnect();
});

test("a child's own avatar is stored as a small square WebP without photo metadata, and can be reset", async () => {
  const user = await db.user.create({ data: { name: "Avatar", email: `avatar-${randomUUID()}@example.test`, role: "STUDENT" } });
  users.push(user.id);
  assert.equal(await kidAvatarDataUrl(user.id), null, "default character until they upload");

  const photo = await sharp({ create: { width: 900, height: 600, channels: 3, background: "#e8453c" } })
    .jpeg()
    .withMetadata({ exif: { IFD0: { Copyright: "secret-gps-test" } } })
    .toBuffer();
  await setKidAvatar(user.id, new File([new Uint8Array(photo)], "me.jpg", { type: "image/jpeg" }));
  const url = await kidAvatarDataUrl(user.id);
  assert.ok(url?.startsWith("data:image/webp;base64,"));
  const stored = Buffer.from(url!.split(",")[1], "base64");
  const meta = await sharp(stored).metadata();
  assert.deepEqual([meta.format, meta.width, meta.height], ["webp", 256, 256]);
  assert.equal(meta.exif, undefined, "photo metadata is dropped");

  await assert.rejects(setKidAvatar(user.id, new File([new TextEncoder().encode("not an image")], "x.png", { type: "image/png" })), /açılamadı/);
  await assert.rejects(setKidAvatar(user.id, new File([new Uint8Array(photo)], "x.gif", { type: "image/gif" })), /JPG, PNG/);

  await removeKidAvatar(user.id);
  assert.equal(await kidAvatarDataUrl(user.id), null);
});
