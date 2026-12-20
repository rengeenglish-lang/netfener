"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "@/server/db";
import { isOwner } from "@/lib/roles";
import { VIEW_AS_COOKIE, VIEW_AS_MAX_AGE, getRealUser, viewAsToken } from "@/server/auth/context";
import { staffLandingPath } from "@/server/services/exam-subsite.service";

/** Super Admin only: open a teacher's panel as they see it (read-only). */
export async function startViewAsAction(formData: FormData) {
  const owner = await getRealUser();
  if (!owner || !isOwner(owner.role)) redirect("/admin");
  const teacher = await db.user.findFirst({ where: { id: String(formData.get("teacherId") ?? ""), role: "TEACHER", isActive: true }, select: { id: true, role: true } });
  if (!teacher) redirect("/admin/yoneticiler");
  console.info("[view-as] start", { ownerId: owner.id, teacherId: teacher.id });
  (await cookies()).set(VIEW_AS_COOKIE, viewAsToken(teacher.id, owner.id), { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: VIEW_AS_MAX_AGE });
  redirect(await staffLandingPath(teacher));
}

export async function stopViewAsAction() {
  (await cookies()).delete(VIEW_AS_COOKIE);
  redirect("/admin/yoneticiler");
}
