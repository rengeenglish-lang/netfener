"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { auth, signOut } from "@/auth";
import { getAuthContext } from "@/server/auth/context";
import { revokeAllAuthSessions, revokeAuthSession } from "@/server/services/auth-sessions.service";

const PAGE = "/dashboard/cihazlar";

/** Signs one device out. Signing out the device in use ends this session too. */
export async function revokeDeviceAction(formData: FormData) {
  const user = await getAuthContext();
  if (!user) redirect("/sign-in");
  const id = String(formData.get("id") ?? "");
  const session = await auth();
  await revokeAuthSession(user.id, id);
  if (session?.sid === id) await signOut({ redirectTo: "/sign-in" });
  revalidatePath(PAGE);
}

/** Signs every device out, including this one. */
export async function signOutEverywhereAction() {
  const user = await getAuthContext();
  if (!user) redirect("/sign-in");
  await revokeAllAuthSessions(user.id);
  await signOut({ redirectTo: "/sign-in" });
}
