"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireApAdmin } from "@/server/auth/context";
import { getLocale, localizeMessage } from "@/lib/i18n-server";
import { t } from "@/lib/i18n";
import { ApTeacherError, addApTeacher, revokeApTeacher, sendApNotice } from "@/server/services/ap-teachers.service";

const back = (path: string, key: "ok" | "hata", text: string) => `${path}?${key}=${encodeURIComponent(text)}`;
const why = async (e: unknown) => localizeMessage(e instanceof ApTeacherError ? e.message : "Bir sorun oluştu. Lütfen tekrar deneyin.");
const TEACHERS = "/admin/ap/ogretmenler";

export async function addApTeacherAction(formData: FormData) {
  const user = await requireApAdmin();
  let target: string;
  try {
    const out = await addApTeacher(user, {
      email: String(formData.get("email") ?? ""),
      name: String(formData.get("name") ?? ""),
      password: String(formData.get("password") ?? "") || undefined,
      subjectIds: formData.getAll("subjectId").map(String),
    });
    target = back(TEACHERS, "ok", await localizeMessage(out.created ? "Yeni AP öğretmeni hesabı oluşturuldu. Şifreyi kişiye kendiniz iletin." : "AP öğretmeni eklendi."));
  } catch (e) {
    target = back(TEACHERS, "hata", await why(e));
  }
  revalidatePath(TEACHERS);
  redirect(target);
}

export async function revokeApTeacherAction(teacherId: string) {
  const user = await requireApAdmin();
  let target: string;
  try {
    const out = await revokeApTeacher(user, teacherId);
    target = back(TEACHERS, "ok", await localizeMessage(out.keepsTeaching ? "AP öğretmenliği kaldırıldı; kişi programlarda öğretmen olarak kalıyor." : "AP öğretmenliği kaldırıldı."));
  } catch (e) {
    target = back(TEACHERS, "hata", await why(e));
  }
  revalidatePath(TEACHERS);
  redirect(target);
}

export async function sendApNoticeAction(formData: FormData) {
  const user = await requireApAdmin();
  const locale = await getLocale();
  let target: string;
  try {
    const count = await sendApNotice(user, {
      audience: String(formData.get("audience") ?? ""),
      subjectId: String(formData.get("subjectId") ?? "") || null,
      email: String(formData.get("email") ?? "") || null,
      title: String(formData.get("title") ?? ""),
      body: String(formData.get("body") ?? ""),
      href: String(formData.get("href") ?? "") || null,
    });
    target = back("/admin/ap/duyuru", "ok", t(locale, `Duyuru ${count} kişiye gönderildi.`, `Notice sent to ${count} ${count === 1 ? "person" : "people"}.`));
  } catch (e) {
    target = back("/admin/ap/duyuru", "hata", await why(e));
  }
  redirect(target);
}
