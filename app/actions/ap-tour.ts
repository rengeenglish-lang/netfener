"use server";

import { getAuthContext } from "@/server/auth/context";
import { claimTourAutoStart, stopTourAutoStart } from "@/server/services/ap-tour.service";

/** The tour asks before opening by itself; false means another tab or an earlier visit already used it. */
export async function claimTourAutoStartAction(): Promise<boolean> {
  const user = await getAuthContext();
  return user ? claimTourAutoStart(user.id) : false;
}

export async function stopTourAutoStartAction(): Promise<void> {
  const user = await getAuthContext();
  if (user) await stopTourAutoStart(user.id);
}
