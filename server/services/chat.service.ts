import "server-only";
import { db } from "@/server/db";
import { notify } from "@/server/services/notifications.service";

/**
 * Messenger-style chat between each student and the Netfener team. A conversation is all the
 * ChatMessage rows of one student; staff (admins and teachers) share the team side.
 */

export const CHAT_MAX_LENGTH = 4000;
const THREAD_LIMIT = 300;

export type ChatBubble = { id: string; body: string; fromStaff: boolean; senderName: string | null; createdAt: Date; readAt: Date | null };

/** One student's conversation, oldest first (the newest THREAD_LIMIT messages). */
export async function getChatThread(studentId: string): Promise<ChatBubble[]> {
  const rows = await db.chatMessage.findMany({
    where: { studentId },
    orderBy: { createdAt: "desc" },
    take: THREAD_LIMIT,
    select: { id: true, body: true, fromStaff: true, createdAt: true, readAt: true, sender: { select: { name: true } } },
  });
  return rows.reverse().map(({ sender, ...row }) => ({ ...row, senderName: sender?.name ?? null }));
}

/** The inbox: every conversation with its newest message and how many student messages staff haven't read. */
export async function listConversations() {
  const latest = await db.chatMessage.findMany({
    distinct: ["studentId"],
    orderBy: [{ studentId: "asc" }, { createdAt: "desc" }],
    select: { studentId: true, body: true, fromStaff: true, createdAt: true, student: { select: { name: true, email: true } } },
  });
  const unread = await db.chatMessage.groupBy({ by: ["studentId"], where: { fromStaff: false, readAt: null }, _count: { _all: true } });
  const unreadBy = new Map(unread.map((row) => [row.studentId, row._count._all]));
  return latest
    .map((row) => ({ ...row, unread: unreadBy.get(row.studentId) ?? 0 }))
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
    .slice(0, 300);
}

/** Unread counts for badges: staff see unread student messages; a student sees unread team messages. */
export function countUnreadForStaff() {
  return db.chatMessage.count({ where: { fromStaff: false, readAt: null } });
}
export function countUnreadForStudent(studentId: string) {
  return db.chatMessage.count({ where: { studentId, fromStaff: true, readAt: null } });
}

/** Opening a conversation marks the other side's messages as seen. */
export function markChatRead(studentId: string, viewer: "staff" | "student") {
  return db.chatMessage.updateMany({ where: { studentId, fromStaff: viewer === "student", readAt: null }, data: { readAt: new Date() } });
}

export async function sendChatMessage(input: { studentId: string; senderId: string; fromStaff: boolean; body: string }) {
  const body = input.body.trim().slice(0, CHAT_MAX_LENGTH);
  if (!body) throw new Error("Lütfen bir mesaj yazın.");
  const student = await db.user.findUnique({ where: { id: input.studentId }, select: { id: true, name: true } });
  if (!student) throw new Error("Öğrenci bulunamadı.");
  const message = await db.chatMessage.create({ data: { studentId: student.id, senderId: input.senderId, fromStaff: input.fromStaff, body } });
  const preview = body.slice(0, 140);
  if (input.fromStaff) {
    // One notification per conversation, refreshed with each new message.
    await notify(student.id, { category: "MESSAGE", key: "chat:netfener", title: "Netfener'den yeni mesaj", body: preview, href: "/dashboard/mesajlar", en: { title: "New message from Netfener", body: preview } });
  } else {
    const admins = await db.user.findMany({ where: { role: { in: ["ADMIN", "SUPER_ADMIN"] }, isActive: true }, select: { id: true } });
    for (const admin of admins) {
      await notify(admin.id, { category: "MESSAGE", key: `chat:${student.id}`, title: `${student.name ?? "Öğrenci"} mesaj gönderdi`, body: preview, href: `/admin/mesajlar?student=${student.id}`, en: { title: `${student.name ?? "A student"} sent a message`, body: preview } });
    }
  }
  return message;
}

/** Students staff can start a chat with, by name or email. */
export function findStudentsForChat(query: string) {
  const q = query.trim();
  if (q.length < 2) return Promise.resolve([]);
  return db.user.findMany({
    where: { OR: [{ name: { contains: q, mode: "insensitive" } }, { email: { contains: q, mode: "insensitive" } }] },
    select: { id: true, name: true, email: true },
    orderBy: { name: "asc" },
    take: 8,
  });
}
