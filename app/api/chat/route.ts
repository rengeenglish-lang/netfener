import { z } from "zod";
import { getAuthContext } from "@/server/auth/context";
import { db } from "@/server/db";
import { isChatAdmin } from "@/lib/chat";
import { ChatError, chatInbox, chatMessages, findChatStudents, sendChat, updateChat } from "@/server/services/chat.service";
const schema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("send"), body: z.string().trim().min(1).max(4000), thread: z.string().max(100).optional(), recipient: z.string().max(100).optional() }),
  z.object({ action: z.literal("preference"), available: z.boolean() }),
  z.object({ action: z.enum(["read", "block", "unblock"]), thread: z.string().max(100), through: z.string().datetime().optional() }),
  z.object({ action: z.literal("report"), thread: z.string().max(100), reason: z.string().trim().min(5).max(1000) }),
  z.object({ action: z.literal("resolve"), report: z.string().max(100) }),
]);
export async function GET(request: Request) {
  const user = await getAuthContext();
  if (!user || !["STUDENT", "ADMIN", "SUPER_ADMIN"].includes(user.role)) return Response.json({ error: "Oturum açmalısın." }, { status: 401 });
  const query = new URL(request.url).searchParams;
  try {
    if (query.has("search")) return Response.json({ students: await findChatStudents(user, (query.get("search") ?? "").trim().slice(0, 80)) });
    if (query.has("thread")) return Response.json(await chatMessages(user, query.get("thread")!.slice(0, 100), query.get("before")?.slice(0, 100)));
    if (query.has("reports")) {
      if (!isChatAdmin(user)) return Response.json({ error: "Yetkisiz işlem." }, { status: 403 });
      const reports = await db.chatReport.findMany({
        where: { resolved: false }, take: 50, orderBy: { createdAt: "desc" },
        select: {
          id: true, reason: true, createdAt: true, reporter: { select: { name: true } },
          thread: { select: {
            body: true, student: { select: { name: true } }, recipient: { select: { name: true } },
            entries: { take: 20, orderBy: { createdAt: "desc" }, select: { id: true, body: true, sender: { select: { name: true } } } },
          } },
        },
      });
      return Response.json({ reports });
    }
    const requested = Number(query.get("page"));
    return Response.json(await chatInbox(user, Number.isInteger(requested) && requested > 0 ? Math.min(requested, 10000) : 1));
  } catch { return Response.json({ error: "Sohbet yüklenemedi veya bu sohbete erişimin yok." }, { status: 403 }); }
}
export async function POST(request: Request) {
  if (Number(request.headers.get("content-length") ?? 0) > 20000) return Response.json({ error: "Mesaj çok uzun." }, { status: 413 });
  if (request.headers.get("origin") !== new URL(request.url).origin) return Response.json({ error: "Yetkisiz istek." }, { status: 403 });
  const user = await getAuthContext();
  if (!user || !["STUDENT", "ADMIN", "SUPER_ADMIN"].includes(user.role)) return Response.json({ error: "Oturum açmalısın." }, { status: 401 });
  const raw = await request.text();
  if (raw.length > 10000) return Response.json({ error: "Mesaj çok uzun." }, { status: 413 });
  let parsed;
  try { parsed = schema.safeParse(JSON.parse(raw)); } catch { return Response.json({ error: "Geçersiz istek." }, { status: 400 }); }
  if (!parsed.success) return Response.json({ error: "Mesajı ve alanları kontrol et." }, { status: 400 });
  const input = parsed.data;
  try {
    if (input.action === "send") return Response.json({ thread: await sendChat(user, input.body, input.thread, input.recipient) });
    if (input.action === "preference") await db.user.update({ where: { id: user.id }, data: { chatAvailable: input.available } });
    else if (input.action === "resolve") {
      if (!isChatAdmin(user)) return Response.json({ error: "Yetkisiz işlem." }, { status: 403 });
      await db.chatReport.update({ where: { id: input.report }, data: { resolved: true } });
    } else await updateChat(user, input.thread, input.action, "reason" in input ? input.reason : undefined, "through" in input ? input.through : undefined);
    return Response.json({ ok: true });
  } catch (error) { return Response.json({ error: error instanceof ChatError ? error.message : "Mesaj kaydedilemedi. Tekrar dene." }, { status: 400 }); }
}
