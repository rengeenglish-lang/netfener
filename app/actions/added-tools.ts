"use server";

import { revalidatePath } from "next/cache";
import { getAuthContext } from "@/server/auth/context";
import { setToolAdded } from "@/server/services/added-tools.service";
import { isToolKey } from "@/lib/addable-tools";

export type ToolAddResult = { status: "ok" } | { status: "signIn" } | { status: "error" };

/** Adds a free tool to the learner's menu, or takes it out. */
export async function setToolAddedAction(tool: string, added: boolean): Promise<ToolAddResult> {
  const user = await getAuthContext();
  if (!user) return { status: "signIn" };
  if (!isToolKey(tool)) return { status: "error" };
  await setToolAdded(user.id, tool, added);
  revalidatePath("/", "layout");
  return { status: "ok" };
}
