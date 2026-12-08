"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { getAuthContext } from "@/server/auth/context";
import { chooseFreePlan } from "@/server/services/plan-choice.service";
import { db } from "@/server/db";
import { addToCart } from "@/server/services/cart.service";
import { claimPerkForCourse } from "@/server/services/plans.service";
import { enrollGroupSlotAndSeries, enrollSlotWithPlan } from "@/server/services/group-availability.service";

/** Plan card "Satın Al" button: puts the plan in the cart and goes straight to payment. */
export async function buyPlanAction(productId: string, formData?: FormData) {
  const user = await getAuthContext();
  if (!user) redirect(`/sign-in?next=${encodeURIComponent("/planlar")}`);
  const product = await db.product.findFirst({ where: { id: productId, category: "PLAN", isPublished: true } });
  if (!product) redirect("/planlar");
  // Family / Friends: the people picker on the card sets how many people the plan covers.
  const people = Number(formData?.get("people") ?? 0) || undefined;
  await addToCart(product.id, user.id, { people });
  revalidatePath("/cart");
  redirect("/checkout");
}

/** Premium plan: join a live group for free using one of the plan's live-lesson perks. */
export async function claimPerkAction(courseId: string, slotId: string | null) {
  const user = await getAuthContext();
  if (!user) redirect(`/sign-in?next=${encodeURIComponent(slotId ? `/group-lessons/${slotId}` : "/dashboard/live-sessions")}`);
  await claimPerkForCourse(user.id, courseId);
  if (slotId) await enrollGroupSlotAndSeries(slotId, user.id).catch(() => undefined);
  revalidatePath("/dashboard/live-sessions");
  redirect("/dashboard/live-sessions");
}

/** Pro / Premium: book this one session with the plan's monthly live-lesson allowance. */
export async function bookWithPlanAction(slotId: string) {
  const user = await getAuthContext();
  if (!user) redirect(`/sign-in?next=${encodeURIComponent(`/group-lessons/${slotId}`)}`);
  try {
    await enrollSlotWithPlan(slotId, user);
  } catch (e) {
    redirect(`/group-lessons/${slotId}?hata=${encodeURIComponent(e instanceof Error ? e.message : "Kayıt yapılamadı.")}`);
  }
  revalidatePath("/dashboard/live-sessions");
  redirect("/dashboard/live-sessions");
}

/** "Ücretsiz planı seç": the learner can now add their exam; the exam cards open next. */
export async function chooseFreePlanAction() {
  const user = await getAuthContext();
  if (!user) redirect(`/register?next=${encodeURIComponent("/planlar")}`);
  await chooseFreePlan(user.id);
  revalidatePath("/", "layout");
  redirect("/exams");
}
