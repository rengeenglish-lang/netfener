"use server";
import { localizeMessage } from "@/lib/i18n-server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { signIn } from "@/auth";
import { getAuthContext } from "@/server/auth/context";
import { addFamilyMember, issueProfileSwitch, removeFamilyMember } from "@/server/services/family.service";
import { studentLandingPath } from "@/server/services/exam-subsite.service";
import { FAMILY_HOME } from "@/lib/family";

export type FamilyFormState = { status: "idle" } | { status: "error"; message: string };

/** "Aile üyesi ekle" (owner only, Gold, at most three). */
export async function addFamilyMemberAction(_: FamilyFormState, formData: FormData): Promise<FamilyFormState> {
  const user = await getAuthContext();
  if (!user) redirect(`/sign-in?next=${encodeURIComponent(FAMILY_HOME)}`);
  const result = await addFamilyMember(user.id, formData.get("name"));
  if (!result.ok) return { status: "error", message: await localizeMessage(result.message)};
  revalidatePath(FAMILY_HOME);
  revalidatePath("/dashboard");
  return { status: "idle" };
}

export async function removeFamilyMemberAction(memberId: string) {
  const user = await getAuthContext();
  if (!user) redirect("/sign-in");
  await removeFamilyMember(user.id, memberId);
  revalidatePath(FAMILY_HOME);
}

/** Opens another profile of the same family: a member's own dashboard, or back to the main account. */
export async function switchProfileAction(targetId: string) {
  const user = await getAuthContext();
  if (!user) redirect("/sign-in");
  const token = await issueProfileSwitch(user.id, targetId);
  if (!token) redirect(FAMILY_HOME);
  // A member lands where their own work is (Çocuk Alanı for ESOL, else their exam or dashboard);
  // the owner comes back to the family page.
  const target = user.familyOwnerId === targetId ? FAMILY_HOME : await studentLandingPath(targetId);
  await signIn("family-switch", { token, redirectTo: target });
}
