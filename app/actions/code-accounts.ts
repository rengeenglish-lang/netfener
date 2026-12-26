"use server";

import { revalidatePath } from "next/cache";
import { requireOwner } from "@/server/auth/context";
import { localizeMessage } from "@/lib/i18n-server";
import { createCodeAccount, regenerateLoginCode, setCodeAccountActive, type CodeAccountRole, type CodeAccountStudies } from "@/server/services/code-accounts.service";

export type CodeCard = { id: string; name: string; role: string; code: string };
type Result = { ok: true; card?: CodeCard } | { ok: false; message: string };

async function run(fn: () => Promise<CodeCard | void>): Promise<Result> {
  await requireOwner();
  try {
    const card = await fn();
    revalidatePath("/admin/kod-hesaplari");
    return { ok: true, ...(card ? { card } : {}) };
  } catch (e) {
    return { ok: false, message: await localizeMessage(e instanceof Error ? e.message : "Something went wrong. Please try again.") };
  }
}

/** Super Admin only: a new account that signs in with a code; the code is returned once. */
export async function createCodeAccountAction(input: { name: string; role: CodeAccountRole } & CodeAccountStudies) {
  return run(async () => {
    const owner = await requireOwner();
    const u = await createCodeAccount(owner, input);
    return { id: u.id, name: u.name, role: u.role, code: u.code };
  });
}

/** Super Admin only: replaces an account's code (the old code stops working, its sessions end). */
export async function regenerateCodeAction(accountId: string) {
  return run(async () => {
    const u = await regenerateLoginCode(accountId);
    return { id: u.id, name: u.name, role: "", code: u.code };
  });
}

export async function setCodeAccountActiveAction(accountId: string, active: boolean) {
  return run(() => setCodeAccountActive(accountId, active));
}
