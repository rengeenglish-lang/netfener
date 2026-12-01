import "server-only";
import { db } from "@/server/db";
import { canReadChat, conversationKey, isChatAdmin, type ChatActor } from "@/lib/chat";
import { notify } from "@/server/services/notifications.service";

export class ChatError extends Error {}

export async function chatThread(actor: ChatActor, id: string) {
  const thread = await db.teacherMessage.findUnique({ where: { id }, include: { student: { select: { id: true, name: true } }, recipient: { select: { id: true, name: true } } } });
  if (!thread || !canReadChat(actor, thread)) throw new ChatError("Sohbete erişilemiyor.");
  return thread;
}
export async function chatInbox(actor: ChatActor, page: number) {
  const [threads, preference] = await Promise.all([
    db.teacherMessage.findMany({ where: isChatAdmin(actor) ? { recipientId: null } : { OR: [{ studentId: actor.id }, { recipientId: actor.id }] }, orderBy: [{ lastMessageAt: "desc" }, { id: "desc" }], take: 31, skip: (page - 1) * 30, select: { id: true, studentId: true, recipientId: true, lastMessageAt: true, studentReadAt: true, recipientReadAt: true, staffReadAt: true, student: { select: { name: true } }, recipient: { select: { name: true } } } }),
    db.user.findUniqueOrThrow({ where: { id: actor.id }, select: { chatAvailable: true } }),
  ]);
  return { available: preference.chatAvailable, more: threads.length > 30, threads: threads.slice(0, 30).map(t => {
    const readAt = isChatAdmin(actor) ? t.staffReadAt : t.studentId === actor.id ? t.studentReadAt : t.recipientReadAt;
    return { id: t.id, name: t.recipientId ? (t.studentId === actor.id ? t.recipient?.name : t.student.name) ?? "Öğrenci" : isChatAdmin(actor) ? t.student.name ?? "Öğrenci" : "Netfener Yönetim", unread: !readAt || t.lastMessageAt > readAt, lastMessageAt: t.lastMessageAt };
  }) };
}
export async function chatMessages(actor: ChatActor, id: string, before?: string) {
  const thread = await chatThread(actor, id);
  const cursor = before ? await db.chatEntry.findFirst({ where: { id: before, threadId: id }, select: { createdAt: true, id: true } }) : null;
  const entries = await db.chatEntry.findMany({ where: { threadId: id, ...(cursor ? { OR: [{ createdAt: { lt: cursor.createdAt } }, { createdAt: cursor.createdAt, id: { lt: cursor.id } }] } : {}) }, orderBy: [{ createdAt: "desc" }, { id: "desc" }], take: 51, select: { id: true, senderId: true, body: true, createdAt: true, sender: { select: { name: true, role: true } } } });
  const otherId = thread.recipientId ? (actor.id === thread.studentId ? thread.recipientId : thread.studentId) : null;
  const blocks = otherId ? await db.chatBlock.findMany({ where: { OR: [{ blockerId: actor.id, blockedId: otherId }, { blockerId: otherId, blockedId: actor.id }] }, select: { blockerId: true } }) : [];
  return { thread: { id, body: thread.body, reply: thread.reply, studentName: thread.student.name, createdAt: thread.createdAt, repliedAt: thread.repliedAt, lastMessageAt: thread.lastMessageAt, otherId, blocked: blocks.length > 0, blockedByMe: blocks.some(b => b.blockerId === actor.id) }, more: entries.length > 50, entries: entries.slice(0, 50).reverse() };
}
export async function findChatStudents(actor: ChatActor, search: string) {
  const me = await db.user.findUniqueOrThrow({ where: { id: actor.id }, select: { chatAvailable: true } });
  if (!me.chatAvailable || search.length < 2 || isChatAdmin(actor)) return [];
  return db.user.findMany({ where: { id: { not: actor.id }, role: "STUDENT", isActive: true, chatAvailable: true, name: { contains: search, mode: "insensitive" }, chatBlocks: { none: { blockedId: actor.id } }, chatBlockedBy: { none: { blockerId: actor.id } } }, take: 15, select: { id: true, name: true } });
}
export async function sendChat(actor: ChatActor, body: string, threadId?: string, recipientId?: string) {
  const result = await db.$transaction(async tx => {
    await tx.$queryRaw`SELECT id FROM users WHERE id IN (${actor.id}, ${recipientId ?? actor.id}) ORDER BY id FOR UPDATE`;
    const since = new Date(Date.now() - 60_000);
    const count = await tx.chatEntry.count({ where: { senderId: actor.id, createdAt: { gte: since } } });
    const roots = await tx.teacherMessage.count({ where: { studentId: actor.id, createdAt: { gte: since } } });
    if (count + roots >= 20) throw new ChatError("Çok hızlı mesaj gönderiyorsun. Bir dakika sonra tekrar dene.");
    let thread = threadId ? await tx.teacherMessage.findUnique({ where: { id: threadId } }) : null;
    if (threadId && (!thread || !canReadChat(actor, thread))) throw new ChatError("Sohbete erişilemiyor.");
    if (!threadId && actor.role !== "STUDENT") throw new ChatError("Yanıtlamak için bir öğrenci sohbeti seç.");
    const peer = thread ? thread.recipientId && (thread.studentId === actor.id ? thread.recipientId : thread.studentId) : recipientId;
    if (peer) {
      if (peer === actor.id) throw new ChatError("Kendine mesaj gönderemezsin.");
      const users = await tx.user.count({ where: { id: { in: [actor.id, peer] }, role: "STUDENT", isActive: true, chatAvailable: true } });
      const blocked = await tx.chatBlock.count({ where: { OR: [{ blockerId: actor.id, blockedId: peer }, { blockerId: peer, blockedId: actor.id }] } });
      if (users !== 2 || blocked) throw new ChatError("Bu öğrenciyle mesajlaşma şu anda kapalı.");
    }
    if (!thread) thread = await tx.teacherMessage.findUnique({ where: { conversationKey: conversationKey(actor.id, recipientId ?? null) } });
    const now = new Date();
    if (!thread) {
      thread = await tx.teacherMessage.create({ data: { studentId: actor.id, recipientId: recipientId ?? null, conversationKey: conversationKey(actor.id, recipientId ?? null), body, studentReadAt: now, lastMessageAt: now } });
    } else {
      await tx.chatEntry.create({ data: { threadId: thread.id, senderId: actor.id, body } });
      await tx.teacherMessage.update({ where: { id: thread.id }, data: { lastMessageAt: now, ...(isChatAdmin(actor) ? { staffReadAt: now } : actor.id === thread.studentId ? { studentReadAt: now } : { recipientReadAt: now }) } });
    }
    return thread;
  });
  const recipients = result.recipientId ? [result.studentId === actor.id ? result.recipientId : result.studentId] : isChatAdmin(actor) ? [result.studentId] : (await db.user.findMany({ where: { role: { in: ["ADMIN", "SUPER_ADMIN"] }, isActive: true }, select: { id: true } })).map(u => u.id);
  await Promise.all(recipients.map(id => notify(id, { category: "MESSAGE", key: `chat:${result.id}`, title: "Yeni sohbet mesajı", body: "Yeni bir mesajın var. Okumak için sohbeti aç.", href: `${result.recipientId || isChatAdmin(actor) ? "/dashboard" : "/admin"}/sohbet?thread=${result.id}` }).catch(() => null)));
  return result.id;
}
export async function updateChat(actor: ChatActor, id: string, action: "read" | "block" | "unblock" | "report", reason?: string, through?: string) {
  const thread = await chatThread(actor, id);
  if (action === "read") {
    const candidate = new Date(through ?? "");
    if (!Number.isFinite(candidate.getTime()) || candidate > thread.lastMessageAt) return;
    const field = isChatAdmin(actor) ? "staffReadAt" : thread.studentId === actor.id ? "studentReadAt" : "recipientReadAt";
    await db.teacherMessage.updateMany({ where: { id, OR: [{ [field]: null }, { [field]: { lt: candidate } }] }, data: { [field]: candidate } }); return;
  }
  if (!thread.recipientId || isChatAdmin(actor)) throw new ChatError("Bu işlem öğrenci sohbetleri içindir.");
  const otherId = actor.id === thread.studentId ? thread.recipientId : thread.studentId;
  if (action === "block") await db.chatBlock.upsert({ where: { blockerId_blockedId: { blockerId: actor.id, blockedId: otherId } }, create: { blockerId: actor.id, blockedId: otherId }, update: {} });
  if (action === "unblock") await db.chatBlock.deleteMany({ where: { blockerId: actor.id, blockedId: otherId } });
  if (action === "report") await db.chatReport.upsert({ where: { threadId_reporterId: { threadId: id, reporterId: actor.id } }, create: { threadId: id, reporterId: actor.id, reason: reason! }, update: { reason: reason!, resolved: false } });
}
