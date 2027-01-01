import "server-only";
import { db } from "@/server/db";
import { DEFAULT_TOOLS, isToolKey, type ToolKey } from "@/lib/addable-tools";

/** The tools the learner added, oldest first; `added` says whether they chose any themselves. */
export async function myTools(userId: string): Promise<{ tools: ToolKey[]; added: boolean }> {
  const rows = await db.userAddedTool.findMany({ where: { userId }, orderBy: { createdAt: "asc" }, select: { tool: true } });
  const tools = rows.map((r) => r.tool).filter(isToolKey);
  return tools.length ? { tools, added: true } : { tools: DEFAULT_TOOLS, added: false };
}

/** Only tools the learner added themselves (the catalogue shows these as "Eklendi"). */
export async function addedToolKeys(userId: string): Promise<ToolKey[]> {
  return (await db.userAddedTool.findMany({ where: { userId }, select: { tool: true } })).map((r) => r.tool).filter(isToolKey);
}

export async function setToolAdded(userId: string, tool: ToolKey, added: boolean) {
  if (added) {
    await db.userAddedTool.upsert({ where: { userId_tool: { userId, tool } }, update: {}, create: { userId, tool } });
  } else {
    await db.userAddedTool.deleteMany({ where: { userId, tool } });
  }
}
