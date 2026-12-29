"use server";

import { revalidatePath } from "next/cache";
import { getAuthContext, requireStaff } from "@/server/auth/context";
import { sendChatMessage } from "@/server/services/chat.service";
import { localizeMessage } from "@/lib/i18n-server";
import { errorText } from "@/lib/form-error";

export type ChatSendResult = { ok: true } | { ok: false; error: string };

/**
 * Sends one chat message. Without studentId the signed-in student writes to the Netfener team;
 * with it, a staff member writes to that student.
 */
export async function sendChatAction(studentId: string | null, body: string): Promise<ChatSendResult> {
  // Auth first and outside the try: requireStaff signals with redirect/forbidden, which must not be caught.
  const sender = studentId ? await requireStaff() : await getAuthContext();
  if (!sender) return { ok: false, error: await localizeMessage("Mesaj göndermek için giriş yapmalısınız.") };
  try {
    await sendChatMessage({ studentId: studentId ?? sender.id, senderId: sender.id, fromStaff: Boolean(studentId), body });
  } catch (error) {
    return { ok: false, error: await localizeMessage(errorText(error, "Mesaj gönderilemedi.")) };
  }
  revalidatePath(studentId ? "/admin/mesajlar" : "/dashboard/mesajlar");
  return { ok: true };
}
