"use server";

import { revalidatePath } from "next/cache";
import { getAuthContext } from "@/server/auth/context";
import { saveCambridgeResult } from "@/server/services/cambridge-results.service";
import { cleanAnswers } from "@/lib/cambridge-results";

export type SaveCambridgeResult = { status: "saved" | "guest" | "skipped" | "error" };

/** Called when a learner finishes a Cambridge paper: stores the server-marked score for Cambridge Raporlarım. */
export async function saveCambridgeResultAction(testId: string, paperId: string, rawAnswers: unknown): Promise<SaveCambridgeResult> {
  const user = await getAuthContext();
  if (!user) return { status: "guest" };
  const answers = cleanAnswers(rawAnswers);
  if (!answers) return { status: "error" };
  try {
    const saved = await saveCambridgeResult(user.id, testId, paperId, answers);
    revalidatePath("/dashboard/cambridge-raporlarim");
    revalidatePath("/cocuk");
    return { status: saved ? "saved" : "skipped" };
  } catch {
    return { status: "error" };
  }
}
