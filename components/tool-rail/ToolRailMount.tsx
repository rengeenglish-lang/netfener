import { auth } from "@/auth";
import { getAuthContext } from "@/server/auth/context";
import { openTasksToday } from "@/server/services/tool-rail.service";
import { countUnreadForStudent } from "@/server/services/chat.service";
import { ToolRail } from "./ToolRail";

/** Shows the tool rail to signed-in students only; badges are counted here, the panels load when opened. */
export async function ToolRailMount() {
  const session = await auth().catch(() => null);
  if (!session?.user) return null;
  const user = await getAuthContext().catch(() => null);
  if (!user || user.role !== "STUDENT" || user.viewingAs) return null;
  const [openTasks, unreadMessages] = await Promise.all([openTasksToday(user.id).catch(() => 0), countUnreadForStudent(user.id).catch(() => 0)]);
  return <ToolRail openTasks={openTasks} unreadMessages={unreadMessages} />;
}
