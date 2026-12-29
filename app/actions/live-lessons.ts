"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { getAuthContext } from "@/server/auth/context";
import { db } from "@/server/db";
import { addToCart } from "@/server/services/cart.service";
import { getGroupSlot, enrollGroupSlotAndSeries } from "@/server/services/group-availability.service";
import { enrollmentGrantsAccess } from "@/lib/diagnostics/access";

/**
 * "Gruba Katıl": students who already pay for the group are booked immediately; everyone else
 * gets the group's monthly price in the cart, tagged with this slot so paying books it.
 */
export async function joinGroupAction(slotId: string) {
  const user = await getAuthContext();
  if (!user) redirect(`/sign-in?next=${encodeURIComponent(`/group-lessons/${slotId}`)}`);
  const slot = await getGroupSlot(slotId);
  if (!slot) redirect("/group-lessons");
  const enrollment = await db.enrollment.findUnique({ where: { userId_courseId: { userId: user.id, courseId: slot.courseId } } });
  if (enrollmentGrantsAccess(enrollment)) {
    await enrollGroupSlotAndSeries(slotId, user.id);
    revalidatePath("/dashboard/live-sessions");
    redirect("/dashboard/live-sessions");
  }
  await addToCart(slot.course.productId, user.id, { groupSlotId: slotId });
  revalidatePath("/cart");
  redirect("/checkout");
}

/** "Devam etmek için öde": one more billing month of the group in the cart, then checkout. */
export async function renewGroupAction(courseId: string) {
  const user = await getAuthContext();
  if (!user) redirect(`/sign-in?next=${encodeURIComponent("/dashboard/live-sessions")}`);
  const course = await db.course.findUnique({ where: { id: courseId } });
  if (!course) redirect("/dashboard/live-sessions");
  await addToCart(course.productId, user.id);
  revalidatePath("/cart");
  redirect("/checkout");
}
