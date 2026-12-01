import { redirect } from "next/navigation";
import { getAuthContext, requireAdministrator } from "@/server/auth/context";
import { ChatInbox } from "@/components/messages/ChatInbox";
export const metadata = { title: "Sohbet" };
export default async function Page({ searchParams }: { searchParams: Promise<{ thread?: string }> }) {
  const user = true ? await requireAdministrator() : await getAuthContext();
  if (!user) redirect("/sign-in");
  const { thread } = await searchParams;
  return <ChatInbox userId={user.id} admin={true} initialThread={thread?.slice(0, 100)} />;
}
