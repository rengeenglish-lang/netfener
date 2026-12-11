"use server";
import { localizeMessage } from "@/lib/i18n-server";

import { revalidatePath } from "next/cache";
import { getAuthContext } from "@/server/auth/context";
import { removeKidAvatar, setKidAvatar } from "@/server/services/kid-avatar.service";
import { KIDS_HOME } from "@/lib/kids";

export type AvatarResult = { ok: true } | { ok: false; message: string };

export async function uploadKidAvatarAction(formData: FormData): Promise<AvatarResult> {
  const user = await getAuthContext();
  if (!user) return { ok: false, message: await localizeMessage("Önce giriş yap.")};
  const file = formData.get("avatar");
  if (!(file instanceof File) || !file.size) return { ok: false, message: await localizeMessage("Bir resim seç.")};
  try {
    await setKidAvatar(user.id, file);
  } catch (e) {
    return { ok: false, message: await localizeMessage(e instanceof Error ? e.message : "Resim yüklenemedi.")};
  }
  revalidatePath(KIDS_HOME);
  return { ok: true };
}

export async function resetKidAvatarAction(): Promise<AvatarResult> {
  const user = await getAuthContext();
  if (!user) return { ok: false, message: await localizeMessage("Önce giriş yap.")};
  await removeKidAvatar(user.id);
  revalidatePath(KIDS_HOME);
  return { ok: true };
}
