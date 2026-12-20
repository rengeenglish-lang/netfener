"use server";

import { revalidatePath } from "next/cache";
import { getAuthContext } from "@/server/auth/context";
import { localizeMessage } from "@/lib/i18n-server";
import { SuggestionError, markSuggestionRead, sendSuggestion } from "@/server/services/suggestions.service";

export type SuggestionState = { status: "idle" | "sent" | "error"; message?: string };

export async function sendSuggestionAction(_prev: SuggestionState, formData: FormData): Promise<SuggestionState> {
  const user = await getAuthContext();
  if (!user) return { status: "error", message: await localizeMessage("Oturumunuz sona erdi; lütfen yeniden giriş yapın.") };
  try {
    await sendSuggestion(user, { body: String(formData.get("suggestion") ?? ""), page: String(formData.get("page") ?? "") });
    return { status: "sent", message: await localizeMessage("Teşekkürler! Önerin Netfener’e ulaştı.") };
  } catch (e) {
    return { status: "error", message: await localizeMessage(e instanceof SuggestionError ? e.message : "Bir sorun oluştu. Lütfen tekrar deneyin.") };
  }
}

export async function markSuggestionReadAction(id: string, read: boolean) {
  const user = await getAuthContext();
  if (!user) return;
  await markSuggestionRead(user, id, read).catch(() => undefined);
  revalidatePath("/admin/oneriler");
}
