"use server";

import { revalidatePath } from "next/cache";
import { requireAdministrator } from "@/server/auth/context";
import { grantProductToUser, revokeAdminGrant } from "@/server/services/admin-grants.service";
import { localizeMessage } from "@/lib/i18n-server";
import { errorText } from "@/lib/form-error";

export type GrantFormState = { status: "idle" | "success" | "error"; message?: string };

export async function grantProductAction(userId: string, _prev: GrantFormState, formData: FormData): Promise<GrantFormState> {
  const admin = await requireAdministrator();
  try {
    const result = await grantProductToUser(admin.id, userId, {
      productId: formData.get("productId") ?? "",
      quantity: formData.get("quantity") || 1,
      note: formData.get("note") ?? "",
    });
    revalidatePath(`/admin/students/${userId}`);
    return { status: "success", message: await localizeMessage(`${result.title} öğrenciye tanımlandı.`) };
  } catch (error) {
    return { status: "error", message: await localizeMessage(errorText(error, "Erişim tanımlanamadı.")) };
  }
}

export async function revokeGrantAction(userId: string, orderId: string) {
  const admin = await requireAdministrator();
  await revokeAdminGrant(admin.id, orderId);
  revalidatePath(`/admin/students/${userId}`);
}
