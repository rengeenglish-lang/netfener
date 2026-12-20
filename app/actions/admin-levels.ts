"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireOwner } from "@/server/auth/context";
import { localizeMessage } from "@/lib/i18n-server";
import { AdminLevelError, makeAdmin, removeAdmin, setAdminLevel } from "@/server/services/admin-levels.service";

const PAGE = "/admin/yoneticiler";
const back = (key: "ok" | "hata", text: string) => `${PAGE}?${key}=${encodeURIComponent(text)}`;
const why = async (e: unknown) => localizeMessage(e instanceof AdminLevelError ? e.message : "Bir sorun oluştu. Lütfen tekrar deneyin.");

export async function makeAdminAction(formData: FormData) {
  const owner = await requireOwner();
  let target: string;
  try {
    const out = await makeAdmin(owner, {
      name: String(formData.get("name") ?? ""),
      // A teacher picked from the list wins over a typed email.
      email: String(formData.get("teacherEmail") || formData.get("email") || ""),
      password: String(formData.get("password") ?? "") || undefined,
      level: String(formData.get("level") ?? ""),
      alsoTeaches: formData.get("alsoTeaches") === "on",
    });
    target = back("ok", await localizeMessage(out.created ? "Yönetici hesabı oluşturuldu. Şifreyi kişiye kendiniz iletin." : "Hesap yönetici yapıldı."));
  } catch (e) {
    target = back("hata", await why(e));
  }
  revalidatePath(PAGE);
  redirect(target);
}

export async function setAdminLevelAction(userId: string, formData: FormData) {
  const owner = await requireOwner();
  let target: string;
  try {
    await setAdminLevel(owner, userId, String(formData.get("level") ?? ""), formData.get("alsoTeaches") === "on");
    target = back("ok", await localizeMessage("Yönetici seviyesi kaydedildi."));
  } catch (e) {
    target = back("hata", await why(e));
  }
  revalidatePath(PAGE);
  redirect(target);
}

export async function removeAdminAction(userId: string) {
  const owner = await requireOwner();
  let target: string;
  try {
    await removeAdmin(owner, userId);
    target = back("ok", await localizeMessage("Yönetici yetkisi kaldırıldı."));
  } catch (e) {
    target = back("hata", await why(e));
  }
  revalidatePath(PAGE);
  redirect(target);
}
