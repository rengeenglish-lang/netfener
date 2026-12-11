"use server";
import { localizeMessage } from "@/lib/i18n-server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { KIDS_HOME, isCambridgeRef } from "@/lib/kids";
import { getAuthContext } from "@/server/auth/context";
import { CHOOSE_PLAN_HREF, hasChosenPlan } from "@/server/services/plan-choice.service";
import { removeSavedTest, saveTest } from "@/server/services/saved-tests.service";
import { redeemFreePass } from "@/server/services/coupons.service";
import { isSavedTestRef } from "@/lib/saved-tests";
import { PLAN_NAMES, type PlanTierCode } from "@/lib/plans";
import { decideEsolAdd, esolLevelOfRef } from "@/lib/esol";
import { canHoldSeveralEsolLevels, esolLevelsOf } from "@/server/services/esol.service";

export type SaveTestResult = { ok: true; saved: boolean } | { ok: false; signIn?: true; choosePlan?: string; message: string };

/** "Ekle" / "Eklendi": adds a test to Testlerim or takes it off again. */
export async function setSavedTestAction(ref: string, saved: boolean): Promise<SaveTestResult> {
  const user = await getAuthContext();
  if (!user) return { ok: false, signIn: true, message: await localizeMessage("Test eklemek için giriş yap.")};
  if (!isSavedTestRef(ref)) return { ok: false, message: await localizeMessage("Test bulunamadı.")};
  if (saved && !(await hasChosenPlan(user))) return { ok: false, choosePlan: CHOOSE_PLAN_HREF, message: await localizeMessage("Test eklemek için önce bir plan seç.")};
  const level = esolLevelOfRef(ref);
  if (saved && level) {
    // Without an Gold an account follows one ESOL level (the ESOL page offers the next level instead).
    const decision = decideEsolAdd(await esolLevelsOf(user.id), level, await canHoldSeveralEsolLevels(user));
    if (decision.kind === "one-level") return { ok: false, message: await localizeMessage("Gold olmadan hesabında tek bir ESOL seviyesi olabilir. Seviye değiştirmek için ESOL sayfasını kullan.")};
  }
  try {
    if (saved) await saveTest(user.id, ref);
    else await removeSavedTest(user.id, ref);
  } catch {
    return { ok: false, message: await localizeMessage("Test bulunamadı.")};
  }
  revalidatePath("/dashboard/testlerim");
  revalidatePath(KIDS_HOME);
  return { ok: true, saved };
}

/** Form version of "Ekle", used on Testlerim after signing up from a library page. */
export async function addSavedTestFormAction(formData: FormData) {
  const ref = String(formData.get("ref") ?? "");
  const r = await setSavedTestAction(ref, true);
  // Cambridge tests are free, so once added they go straight to Çocuk Alanı.
  if (r.ok && isCambridgeRef(ref)) redirect(KIDS_HOME);
  if (!r.ok && r.choosePlan) redirect(r.choosePlan);
}

export async function removeSavedTestFormAction(formData: FormData) {
  await setSavedTestAction(String(formData.get("ref") ?? ""), false);
}

export type FreePassState = { status: "idle" } | { status: "ok"; message: string } | { status: "error"; message: string };

/** Uses a free-pass coupon code from Testlerim. */
export async function redeemFreePassAction(_: FreePassState, formData: FormData): Promise<FreePassState> {
  const user = await getAuthContext();
  if (!user) return { status: "error", message: await localizeMessage("Kodu kullanmak için giriş yap.")};
  const result = await redeemFreePass(user.id, String(formData.get("code") ?? ""));
  if (!result.ok) return { status: "error", message: await localizeMessage(result.message)};
  revalidatePath("/dashboard/testlerim");
  const until = result.expiresAt.toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Istanbul" });
  return { status: "ok", message: await localizeMessage(`Kod kullanıldı: ${result.days} gün ${PLAN_NAMES[result.tier as PlanTierCode]} erişimin ${until} tarihine kadar açık. Tüm testlerin açıldı.`)};
}
