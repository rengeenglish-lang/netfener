"use server";
import { isAdmin } from "@/lib/roles";
import { localizeMessage } from "@/lib/i18n-server";

import { revalidatePath } from "next/cache";
import { forbidden, redirect } from "next/navigation";
import { getAuthContext } from "@/server/auth/context";
import { saveSpeakingClubRooms, submitPlacement } from "@/server/services/speaking-club.service";
import { CLUB_GROUPS } from "@/lib/speaking-club";
import { setSpeakingClubConsent } from "@/server/services/consent.service";

export async function submitPlacementAction(form: FormData) {
  const user = await getAuthContext();
  if (!user) redirect("/sign-in?next=/dashboard/speaking-club/seviye-testi");
  const answers: Record<string, number> = {};
  for (const [key, value] of form.entries()) {
    if (key.startsWith("q_")) answers[key.slice(2)] = Number(value);
  }
  await submitPlacement(user.id, answers);
  revalidatePath("/dashboard");
  redirect("/dashboard/speaking-club?sonuc=1");
}

export type RoomsFormState = { status: "idle" | "success" | "error"; message?: string };

export async function saveSpeakingClubRoomsAction(_prev: RoomsFormState, form: FormData): Promise<RoomsFormState> {
  const user = await getAuthContext();
  if (!user || !isAdmin(user.role)) forbidden();
  try {
    await saveSpeakingClubRooms({
      rooms: CLUB_GROUPS.map((g) => ({ key: g.key, url: String(form.get(`url_${g.key}`) ?? ""), schedule: String(form.get(`schedule_${g.key}`) ?? "") })),
      note: String(form.get("note") ?? ""),
    });
  } catch (e) {
    return { status: "error", message: await localizeMessage(e instanceof Error ? e.message : "Kaydedilemedi.")};
  }
  revalidatePath("/admin/speaking-club");
  revalidatePath("/dashboard", "layout");
  return { status: "success", message: await localizeMessage("Speaking Club odaları kaydedildi.")};
}

/** Speaking Club: accept the conditions, including recording and social-media sharing (required to join). */
export async function giveSpeakingClubConsentAction(form: FormData) {
  const user = await getAuthContext();
  if (!user) redirect("/sign-in?next=/dashboard/speaking-club");
  if (form.get("consent") !== "on") redirect("/dashboard/speaking-club?onay=eksik");
  await setSpeakingClubConsent(user.id, true);
  revalidatePath("/dashboard", "layout");
  redirect("/dashboard/speaking-club");
}

/** "Rızamı geri çek": stops recording from now on and ends Speaking Club access. */
export async function withdrawSpeakingClubConsentAction() {
  const user = await getAuthContext();
  if (!user) redirect("/sign-in?next=/dashboard/speaking-club");
  await setSpeakingClubConsent(user.id, false);
  revalidatePath("/dashboard", "layout");
  redirect("/dashboard/speaking-club");
}
