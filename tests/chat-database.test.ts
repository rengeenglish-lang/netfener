import { test, after } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { db } from "../server/db";
import { countUnreadForStaff, countUnreadForStudent, findStudentsForChat, getChatThread, listConversations, markChatRead, sendChatMessage } from "../server/services/chat.service";

const url = new URL(process.env.DATABASE_URL!);
if (!["127.0.0.1", "localhost"].includes(url.hostname) || !url.pathname.endsWith("_test")) throw new Error("Requires isolated local *_test database");
after(async () => db.$disconnect());

test("a student and the Netfener team chat back and forth, with unread counts and notifications", async () => {
  const stamp = randomUUID();
  const admin = await db.user.create({ data: { name: "Team Admin", email: `a${stamp}@example.test`, role: "ADMIN" } });
  const student = await db.user.create({ data: { name: `Chat Student ${stamp}`, email: `s${stamp}@example.test` } });
  const unreadBefore = await countUnreadForStaff();

  await sendChatMessage({ studentId: student.id, senderId: student.id, fromStaff: false, body: "Hello, can I change my lesson time?" });
  await sendChatMessage({ studentId: student.id, senderId: student.id, fromStaff: false, body: "Thursday would be great." });
  assert.equal(await countUnreadForStaff(), unreadBefore + 2);
  const adminNote = await db.notification.findFirst({ where: { userId: admin.id, href: `/admin/mesajlar?student=${student.id}` } });
  assert.ok(adminNote, "admins are notified, with a link to the conversation");

  const inbox = await listConversations();
  const row = inbox.find((c) => c.studentId === student.id);
  assert.equal(row?.unread, 2);
  assert.equal(row?.body, "Thursday would be great.", "the newest message is the preview");

  await markChatRead(student.id, "staff");
  assert.equal(await countUnreadForStaff(), unreadBefore);
  await sendChatMessage({ studentId: student.id, senderId: admin.id, fromStaff: true, body: "Of course, Thursday at 18:00 is booked." });
  assert.equal(await countUnreadForStudent(student.id), 1);
  assert.ok(await db.notification.findFirst({ where: { userId: student.id, href: "/dashboard/mesajlar" } }));

  const thread = await getChatThread(student.id);
  assert.deepEqual(thread.map((m) => [m.fromStaff, m.body]), [
    [false, "Hello, can I change my lesson time?"],
    [false, "Thursday would be great."],
    [true, "Of course, Thursday at 18:00 is booked."],
  ]);
  assert.equal(thread[2].senderName, "Team Admin");
  assert.ok(thread[0].readAt && !thread[2].readAt);
  await markChatRead(student.id, "student");
  assert.equal(await countUnreadForStudent(student.id), 0);

  assert.equal((await findStudentsForChat(stamp.slice(0, 8)))[0]?.id, student.id);
  await assert.rejects(sendChatMessage({ studentId: student.id, senderId: student.id, fromStaff: false, body: "   " }));
  await assert.rejects(sendChatMessage({ studentId: "missing", senderId: admin.id, fromStaff: true, body: "Hi" }));
});
