"use server";

import { revalidatePath } from "next/cache";
import { getAuthContext } from "@/server/auth/context";
import { db } from "@/server/db";
import { prepareAttempt } from "@/lib/cambridge/attempts";

type SaveResult = { status: "saved"; id: string } | { status: "guest" | "error" };
export async function saveCambridgeAttempt(input: unknown): Promise<SaveResult> {
  const user = await getAuthContext(true);
  if (!user) return { status: "guest" };
  try {
    const data = prepareAttempt(input);
    // The client supplies answers, never an authoritative score or student ID.
    // An immutable, per-user key makes retries safe, including concurrent requests.
    const attempt = await db.cambridgeAttempt.upsert({
      where: { userId_attemptKey: { userId: user.id, attemptKey: data.attemptKey } },
      create: { ...data, userId: user.id }, update: {}, select: { id: true },
    });
    revalidatePath("/dashboard/cambridge");
    revalidatePath("/dashboard");
    return { status: "saved", id: attempt.id };
  } catch {
    return { status: "error" };
  }
}
