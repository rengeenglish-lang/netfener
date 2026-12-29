"use server";
import { localizeMessage } from "@/lib/i18n-server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getAuthContext, requireStaff } from "@/server/auth/context";
import { db } from "@/server/db";
import { addToCart } from "@/server/services/cart.service";
import { getGroupSlot, enrollGroupSlotAndSeries } from "@/server/services/group-availability.service";
import { enrollmentGrantsAccess } from "@/lib/diagnostics/access";
import { sendTeacherMessage, replyToTeacherMessage, sendStaffMessage, replyToStaffMessage } from "@/server/services/messages.service";
import { errorText } from "@/lib/form-error";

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

export type MessageFormState = { status: "idle" | "error" | "success"; message?: string };

const messageSchema = z.object({
  body: z.string().trim().min(5, "Mesajınız en az 5 karakter olmalı.").max(2000, "Mesajınız en fazla 2000 karakter olabilir."),
  courseId: z.string().optional(),
});

export async function sendTeacherMessageAction(_state: MessageFormState, formData: FormData): Promise<MessageFormState> {
  const user = await getAuthContext();
  if (!user) redirect(`/sign-in?next=${encodeURIComponent("/dashboard/mesajlar")}`);
  const parsed = messageSchema.safeParse({ body: formData.get("body"), courseId: formData.get("courseId") || undefined });
  if (!parsed.success) return { status: "error", message: await localizeMessage(parsed.error.issues[0]?.message ?? "Mesaj gönderilemedi.")};
  try {
    await sendTeacherMessage(user.id, parsed.data.body, parsed.data.courseId ?? null);
  } catch (error) {
    return { status: "error", message: await localizeMessage(errorText(error, "Mesaj gönderilemedi."))};
  }
  revalidatePath("/dashboard/mesajlar");
  return { status: "success", message: await localizeMessage("Mesajın öğretmenine iletildi. Yanıt geldiğinde bildirim alacaksın.")};
}

export async function replyTeacherMessageAction(messageId: string, _state: MessageFormState, formData: FormData): Promise<MessageFormState> {
  const staff = await requireStaff();
  const reply = String(formData.get("reply") ?? "").trim();
  if (reply.length < 2) return { status: "error", message: await localizeMessage("Lütfen bir yanıt yazın.")};
  try {
    await replyToTeacherMessage(messageId, staff.id, reply.slice(0, 4000));
  } catch (error) {
    return { status: "error", message: await localizeMessage(errorText(error, "Yanıt gönderilemedi.")) };
  }
  revalidatePath("/admin/mesajlar");
  return { status: "success", message: await localizeMessage("Yanıt gönderildi.")};
}

const staffMessageSchema = z.object({
  body: z.string().trim().min(2, "Lütfen bir mesaj yazın.").max(4000, "Mesaj en fazla 4000 karakter olabilir."),
  studentId: z.string().trim().optional(),
  email: z.string().trim().toLowerCase().optional(),
});

/** Staff write to a student: from the student's page (studentId) or the messages page (email). */
export async function sendStaffMessageAction(_state: MessageFormState, formData: FormData): Promise<MessageFormState> {
  const staff = await requireStaff();
  const parsed = staffMessageSchema.safeParse({ body: formData.get("body"), studentId: formData.get("studentId") || undefined, email: formData.get("email") || undefined });
  if (!parsed.success) return { status: "error", message: await localizeMessage(parsed.error.issues[0]?.message ?? "Mesaj gönderilemedi.") };
  const student = parsed.data.studentId
    ? await db.user.findUnique({ where: { id: parsed.data.studentId }, select: { id: true } })
    : parsed.data.email ? await db.user.findUnique({ where: { email: parsed.data.email }, select: { id: true } }) : null;
  if (!student) return { status: "error", message: await localizeMessage("Bu e-posta adresiyle kayıtlı bir öğrenci bulunamadı.") };
  try {
    await sendStaffMessage(staff.id, student.id, parsed.data.body);
  } catch (error) {
    return { status: "error", message: await localizeMessage(errorText(error, "Mesaj gönderilemedi.")) };
  }
  revalidatePath("/admin/mesajlar");
  revalidatePath(`/admin/students/${student.id}`);
  return { status: "success", message: await localizeMessage("Mesaj öğrenciye gönderildi. Öğrenci bildirim alacak.") };
}

/** The student answers a message Netfener staff sent them. */
export async function replyStaffMessageAction(messageId: string, _state: MessageFormState, formData: FormData): Promise<MessageFormState> {
  const user = await getAuthContext();
  if (!user) redirect(`/sign-in?next=${encodeURIComponent("/dashboard/mesajlar")}`);
  const reply = String(formData.get("reply") ?? "").trim();
  if (reply.length < 2) return { status: "error", message: await localizeMessage("Lütfen bir yanıt yazın.") };
  try {
    await replyToStaffMessage(messageId, user.id, reply.slice(0, 4000));
  } catch (error) {
    return { status: "error", message: await localizeMessage(errorText(error, "Yanıt gönderilemedi.")) };
  }
  revalidatePath("/dashboard/mesajlar");
  return { status: "success", message: await localizeMessage("Yanıtın gönderildi.") };
}
