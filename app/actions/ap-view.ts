"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { AP_VIEW_COOKIE, getAuthContext } from "@/server/auth/context";
import { isApAdmin } from "@/lib/roles";

/** The AP dashboard's view switch for admins who also teach: "admin" (everything) or "teacher" (their own). */
export async function setApViewAction(view: "admin" | "teacher") {
  const user = await getAuthContext();
  if (!user || !isApAdmin(user.role) || !user.alsoTeaches) return;
  const store = await cookies();
  if (view === "teacher") store.set(AP_VIEW_COOKIE, "teacher", { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 60 * 60 * 24 * 180 });
  else store.delete(AP_VIEW_COOKIE);
  revalidatePath("/admin/ap", "layout");
}
