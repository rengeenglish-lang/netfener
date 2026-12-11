"use server";
import { localizeMessage } from "@/lib/i18n-server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { KIDS_HOME } from "@/lib/kids";
import { isEsolLevel } from "@/lib/esol";
import { getAuthContext } from "@/server/auth/context";
import { CHOOSE_PLAN_HREF, hasChosenPlan } from "@/server/services/plan-choice.service";
import { addEsolLevel, moveToNextEsolLevel, switchToEsolLevel } from "@/server/services/esol.service";
import type { CambridgeLevel } from "@/content/cambridge-tests/types";

export type EsolAddResult =
  | { status: "signIn"; href: string }
  | { status: "choosePlan"; href: string }
  | { status: "one-level"; current: CambridgeLevel; next: CambridgeLevel | null }
  | { status: "other-exam"; current: string; level: CambridgeLevel }
  | { status: "error"; message: string };

function refresh() {
  revalidatePath(KIDS_HOME);
  revalidatePath("/esol");
  revalidatePath("/dashboard/testlerim");
}

/** ESOL card "Ekle": adds the whole level and opens Çocuk Alanı, or explains the one-level rule. */
export async function addEsolLevelAction(level: string): Promise<EsolAddResult> {
  const user = await getAuthContext();
  if (!user) return { status: "signIn", href: `/register?next=${encodeURIComponent("/esol")}` };
  if (!isEsolLevel(level)) return { status: "error", message: await localizeMessage("Seviye bulunamadı.")};
  if (!(await hasChosenPlan(user))) return { status: "choosePlan", href: CHOOSE_PLAN_HREF };
  const decision = await addEsolLevel(user, level);
  if (decision.kind === "one-level") return { status: "one-level", current: decision.current, next: decision.next };
  if (decision.kind === "other-exam") return { status: "other-exam", current: decision.current, level };
  refresh();
  redirect(KIDS_HOME);
}

/** "Evet, sonraki seviyeyi ekle" in the one-level pop-up. */
export async function moveToNextEsolLevelAction(): Promise<EsolAddResult> {
  const user = await getAuthContext();
  if (!user) return { status: "signIn", href: `/sign-in?next=${encodeURIComponent("/esol")}` };
  if (!(await hasChosenPlan(user))) return { status: "choosePlan", href: CHOOSE_PLAN_HREF };
  const next = await moveToNextEsolLevel(user.id);
  if (!next) return { status: "error", message: await localizeMessage("Bir sonraki seviye bulunamadı.")};
  refresh();
  redirect(KIDS_HOME);
}

/** "Evet, ESOL'e geç" when the learner follows another exam without an Gold. */
export async function switchToEsolLevelAction(level: string): Promise<EsolAddResult> {
  const user = await getAuthContext();
  if (!user) return { status: "signIn", href: `/sign-in?next=${encodeURIComponent("/esol")}` };
  if (!isEsolLevel(level)) return { status: "error", message: await localizeMessage("Seviye bulunamadı.")};
  if (!(await hasChosenPlan(user))) return { status: "choosePlan", href: CHOOSE_PLAN_HREF };
  await switchToEsolLevel(user.id, level);
  refresh();
  revalidatePath("/", "layout");
  redirect(KIDS_HOME);
}
