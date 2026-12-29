"use server";

import { revalidatePath } from "next/cache";
import { requireOwner } from "@/server/auth/context";
import { localizeMessage } from "@/lib/i18n-server";
import { importSchoolList, type ImportedStudent } from "@/server/services/school-roster.service";

export type SchoolImportState =
  | { status: "idle" }
  | { status: "error"; message: string }
  | { status: "done"; course: { id: string; name: string }; subject: string; group: string; results: ImportedStudent[] };

/**
 * Owner only. Reads the uploaded school export in memory (never stored), keeps names, groups and
 * parents' emails, and makes the class accounts. The first passwords exist only in this response.
 */
export async function importSchoolListAction(_prev: SchoolImportState, formData: FormData): Promise<SchoolImportState> {
  const owner = await requireOwner();
  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) return { status: "error", message: await localizeMessage("Choose a CSV file.") };
  if (file.size > 1_000_000) return { status: "error", message: await localizeMessage("The file is larger than 1 MB.") };
  const group = String(formData.get("group") ?? "");
  try {
    const out = await importSchoolList(owner, { text: await file.text(), group, subjectId: String(formData.get("subjectId") ?? ""), resetPending: formData.get("resetPending") === "on" });
    revalidatePath("/admin/ap/kurslar");
    return { status: "done", group: group.trim(), ...out };
  } catch (e) {
    return { status: "error", message: await localizeMessage(e instanceof Error ? e.message : "Something went wrong. Please try again.") };
  }
}
