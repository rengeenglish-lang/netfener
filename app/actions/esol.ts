"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { KIDS_HOME } from "@/lib/kids";
import { isEsolLevel } from "@/lib/esol";
import { getAuthContext } from "@/server/auth/context";
import { addEsolLevel, moveToNextEsolLevel } from "@/server/services/esol.service";
import type { CambridgeLevel } from "@/content/cambridge-tests/types";

export type EsolAddResult =
  | { status: "signIn"; href: string }
  | { status: "one-level"; current: CambridgeLevel; next: CambridgeLevel | null }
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
  if (!isEsolLevel(level)) return { status: "error", message: "Seviye bulunamadı." };
  const decision = await addEsolLevel(user, level);
  if (decision.kind === "one-level") return { status: "one-level", current: decision.current, next: decision.next };
  refresh();
  redirect(KIDS_HOME);
}

/** "Evet, sonraki seviyeyi ekle" in the one-level pop-up. */
export async function moveToNextEsolLevelAction(): Promise<EsolAddResult> {
  const user = await getAuthContext();
  if (!user) return { status: "signIn", href: `/sign-in?next=${encodeURIComponent("/esol")}` };
  const next = await moveToNextEsolLevel(user.id);
  if (!next) return { status: "error", message: "Bir sonraki seviye bulunamadı." };
  refresh();
  redirect(KIDS_HOME);
}
