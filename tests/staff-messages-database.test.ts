import { test, after } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { db } from "../server/db";
import { listMessagesForStaff, listMessagesForStudent, replyToStaffMessage, replyToTeacherMessage, sendStaffMessage, sendTeacherMessage } from "../server/services/messages.service";

const url = new URL(process.env.DATABASE_URL!);
if (!["127.0.0.1", "localhost"].includes(url.hostname) || !url.pathname.endsWith("_test")) throw new Error("Requires isolated local *_test database");
after(async () => db.$disconnect());

test("staff can start a conversation with a student, who is notified and can answer once", async () => {
  const stamp = randomUUID();
  const staff = await db.user.create({ data: { name: "Netfener Admin", email: `a${stamp}@example.test`, role: "ADMIN" } });
  const student = await db.user.create({ data: { name: "Message Student", email: `s${stamp}@example.test` } });
  const other = await db.user.create({ data: { name: "Other Student", email: `o${stamp}@example.test` } });

  const message = await sendStaffMessage(staff.id, student.id, "Your speaking homework is ready.");
  const note = await db.notification.findFirst({ where: { userId: student.id, href: "/dashboard/mesajlar" } });
  assert.ok(note, "the student is notified");

  const inbox = await listMessagesForStudent(student.id);
  assert.equal(inbox[0].sentById, staff.id);
  assert.equal(inbox[0].sentBy?.name, "Netfener Admin");

  // Only the recipient can answer, only once, and staff cannot "reply" to their own message.
  await assert.rejects(replyToStaffMessage(message.id, other.id, "Not mine"));
  await assert.rejects(replyToTeacherMessage(message.id, staff.id, "Staff reply"));
  await replyToStaffMessage(message.id, student.id, "Thank you, I'll do it today.");
  await assert.rejects(replyToStaffMessage(message.id, student.id, "Again"));
  const answered = await db.teacherMessage.findUniqueOrThrow({ where: { id: message.id } });
  assert.equal(answered.reply, "Thank you, I'll do it today.");
  assert.equal(answered.repliedById, student.id);
  assert.ok(await db.notification.findFirst({ where: { userId: staff.id, href: "/admin/mesajlar" } }), "the sender hears about the reply");

  // Student questions still waiting for staff come before everything else.
  const question = await sendTeacherMessage(student.id, "Can I move my lesson?", null);
  const staffView = await listMessagesForStaff();
  const position = staffView.findIndex((m) => m.id === question.id);
  assert.ok(position >= 0);
  assert.ok(staffView.slice(0, position + 1).every((m) => !m.sentById && !m.repliedAt), "waiting questions are listed first");

  await assert.rejects(sendStaffMessage(staff.id, "missing-user", "Hello"));
});
