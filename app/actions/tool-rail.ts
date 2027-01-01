"use server";

import { z } from "zod";
import { getAuthContext } from "@/server/auth/context";
import { railHomework, railMessages, railNotes, railTasks, railWords } from "@/server/services/tool-rail.service";
import { addStudentCard } from "@/server/services/coaching/vocab.service";
import { markChatRead } from "@/server/services/chat.service";
import { getLocale } from "@/lib/i18n-server";
import { t } from "@/lib/i18n";

export type RailPanelData = {
  tasks: Awaited<ReturnType<typeof railTasks>>;
  homework: Awaited<ReturnType<typeof railHomework>>;
  words: Awaited<ReturnType<typeof railWords>>;
  notes: Awaited<ReturnType<typeof railNotes>>;
  messages: Awaited<ReturnType<typeof railMessages>>;
};
export type RailPanelKey = keyof RailPanelData;

const LOADERS: { [K in RailPanelKey]: (userId: string) => Promise<RailPanelData[K]> } = {
  tasks: railTasks,
  homework: railHomework,
  words: railWords,
  notes: railNotes,
  messages: railMessages,
};

/** Loads one panel of the tool rail for the signed-in student; null when signed out. */
export async function loadRailPanelAction<K extends RailPanelKey>(panel: K): Promise<RailPanelData[K] | null> {
  const user = await getAuthContext();
  if (!user || !(panel in LOADERS)) return null;
  const data = await LOADERS[panel](user.id);
  // Opening the messages panel counts as reading them, as the full chat page does.
  if (panel === "messages") await markChatRead(user.id, "student").catch(() => undefined);
  return data;
}

/** Adds a word to the student's flashcards from the word notebook panel. */
export async function addRailWordAction(term: string, meaning: string): Promise<{ ok: boolean; message: string }> {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const user = await getAuthContext();
  if (!user) return { ok: false, message: L("Oturumun sona erdi; yeniden giriş yap.", "Your session ended; please sign in again.") };
  const parsed = z.object({ term: z.string().trim().min(1).max(80), meaning: z.string().trim().min(1).max(200) }).safeParse({ term, meaning });
  if (!parsed.success) return { ok: false, message: L("Kelimeyi ve anlamını yaz.", "Write the word and its meaning.") };
  try {
    await addStudentCard(user.id, parsed.data);
    return { ok: true, message: L(`“${parsed.data.term}” kartlarına eklendi.`, `“${parsed.data.term}” was added to your cards.`) };
  } catch {
    return { ok: false, message: L("Kelime eklenemedi. Tekrar dene.", "The word couldn't be added. Try again.") };
  }
}
