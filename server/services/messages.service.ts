import "server-only";
import { db } from "@/server/db";
import { notify } from "@/server/services/notifications.service";

export async function sendTeacherMessage(studentId: string, body: string, courseId: string | null) {
  if (courseId) {
    const enrollment = await db.enrollment.findUnique({ where: { userId_courseId: { userId: studentId, courseId } } });
    if (!enrollment) throw new Error("Bu gruba kayıtlı değilsiniz.");
  }
  const message = await db.teacherMessage.create({ data: { studentId, courseId, body } });
  // The group's instructors hear about it directly; with no instructor assigned, every admin does.
  const instructorIds = courseId
    ? (await db.liveSession.findMany({ where: { courseId, instructorId: { not: null } }, select: { instructorId: true }, distinct: ["instructorId"] })).map((s) => s.instructorId!)
    : [];
  const recipients = instructorIds.length
    ? instructorIds
    : (await db.user.findMany({ where: { role: "ADMIN", isActive: true }, select: { id: true } })).map((u) => u.id);
  for (const id of recipients) {
    await notify(id, { category: "MESSAGE", key: "staff-messages", title: "Yeni öğrenci mesajı", body: body.slice(0, 140), href: "/admin/mesajlar" });
  }
  return message;
}

export function listMessagesForStudent(studentId: string) {
  return db.teacherMessage.findMany({
    where: { studentId },
    include: { course: { include: { product: { select: { title: true } } } }, repliedBy: { select: { name: true } }, sentBy: { select: { name: true } } },
    orderBy: { createdAt: "desc" },
  });
}

/** Student questions still waiting for staff come first; everything else is newest first. */
export async function listMessagesForStaff() {
  const messages = await db.teacherMessage.findMany({
    include: {
      student: { select: { name: true, email: true } },
      course: { include: { product: { select: { title: true } } } },
      repliedBy: { select: { name: true } },
      sentBy: { select: { name: true } },
    },
    orderBy: { createdAt: "desc" },
    take: 200,
  });
  const waiting = (m: (typeof messages)[number]) => !m.sentById && !m.repliedAt;
  return [...messages.filter(waiting), ...messages.filter((m) => !waiting(m))];
}

/** Staff start a conversation with a student; the student is notified and can answer it. */
export async function sendStaffMessage(staffId: string, studentId: string, body: string) {
  const student = await db.user.findUnique({ where: { id: studentId }, select: { id: true } });
  if (!student) throw new Error("Öğrenci bulunamadı.");
  const message = await db.teacherMessage.create({ data: { studentId, sentById: staffId, body } });
  await notify(studentId, { category: "MESSAGE", key: `staff-message:${message.id}`, title: "Netfener'den yeni mesaj", body: body.slice(0, 140), href: "/dashboard/mesajlar", en: { title: "New message from Netfener", body: body.slice(0, 140) } });
  return message;
}

/** The student answers a message staff started; whoever sent it hears about it. */
export async function replyToStaffMessage(messageId: string, studentId: string, reply: string) {
  const message = await db.teacherMessage.findUnique({ where: { id: messageId } });
  if (!message || message.studentId !== studentId || !message.sentById) throw new Error("Mesaj bulunamadı.");
  if (message.repliedAt) throw new Error("Bu mesajı zaten yanıtladın.");
  const updated = await db.teacherMessage.update({ where: { id: messageId }, data: { reply, repliedById: studentId, repliedAt: new Date() } });
  await notify(message.sentById, { category: "MESSAGE", key: `staff-message-reply:${message.id}`, title: "Öğrenci mesajınızı yanıtladı", body: reply.slice(0, 140), href: "/admin/mesajlar", en: { title: "A student replied to your message", body: reply.slice(0, 140) } });
  return updated;
}

export async function replyToTeacherMessage(messageId: string, staffId: string, reply: string) {
  const existing = await db.teacherMessage.findUnique({ where: { id: messageId }, select: { sentById: true } });
  if (!existing || existing.sentById) throw new Error("Mesaj bulunamadı.");
  const message = await db.teacherMessage.update({
    where: { id: messageId },
    data: { reply, repliedById: staffId, repliedAt: new Date() },
  });
  await notify(message.studentId, { category: "MESSAGE", key: "message-replies", title: "Öğretmenin mesajını yanıtladı", body: reply.slice(0, 140), href: "/dashboard/mesajlar", en: { title: "Your teacher replied to your message", body: reply.slice(0, 140) } });
  return message;
}
