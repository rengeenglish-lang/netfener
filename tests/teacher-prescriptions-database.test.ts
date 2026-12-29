import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { after, test } from "node:test";
import { db } from "../server/db";
import { completeTask, ensureWeekPlan } from "../server/services/coaching/plan.service";
import { createPrescription, finishPrescription, isTeacherLed, lessonForPrescription, prescriptionOptions } from "../server/services/coaching/prescriptions.service";
import { weekStartOf, dayKey } from "../lib/coaching/time";

const userIds: string[] = [];
const productIds: string[] = [];

after(async () => {
  await db.teacherPrescription.deleteMany({ where: { studentId: { in: userIds } } });
  await db.groupLessonEnrollment.deleteMany({ where: { studentId: { in: userIds } } });
  await db.liveSession.deleteMany({ where: { course: { productId: { in: productIds } } } });
  await db.product.deleteMany({ where: { id: { in: productIds } } });
  await db.user.deleteMany({ where: { id: { in: userIds } } });
  await db.$disconnect();
});

async function makeUser(role: "STUDENT" | "TEACHER", name: string) {
  const user = await db.user.create({ data: { email: `rx-${randomUUID()}@test.local`, name, role } });
  userIds.push(user.id);
  return user;
}

test("a teacher's plan waits until the student completes the current one, and replaces the auto plan", async () => {
  const teacher = await makeUser("TEACHER", "Ayşe Öğretmen");
  const otherTeacher = await makeUser("TEACHER", "Başka Öğretmen");
  const student = await makeUser("STUDENT", "Mutlu Öğrenci");
  const product = await db.product.create({ data: { slug: `rx-${randomUUID()}`, title: "Grup", category: "PREP_GROUP", basePrice: 0, salePrice: 0, course: { create: { deliveryFormat: "LIVE_ONLY" } } }, include: { course: true } });
  productIds.push(product.id);
  const now = Date.now();
  const past = await db.liveSession.create({ data: { courseId: product.course!.id, title: "Okuma", instructorId: teacher.id, startsAt: new Date(now - 3 * 3600_000), endsAt: new Date(now - 2 * 3600_000) } });
  const future = await db.liveSession.create({ data: { courseId: product.course!.id, title: "Gelecek", instructorId: teacher.id, startsAt: new Date(now + 3600_000), endsAt: new Date(now + 2 * 3600_000) } });
  await db.groupLessonEnrollment.create({ data: { slotId: past.id, studentId: student.id } });
  await db.groupLessonEnrollment.create({ data: { slotId: future.id, studentId: student.id } });

  // Only after the lesson started, only the lesson's teacher.
  assert.equal(await lessonForPrescription(teacher, future.id, student.id), null);
  assert.equal(await lessonForPrescription(otherTeacher, past.id, student.id), null);
  assert.ok(await lessonForPrescription(teacher, past.id, student.id));

  const options = await prescriptionOptions(student.id);
  const keys = options.groups.flatMap((g) => g.items.map((i) => i.key));
  assert.ok(keys.includes("VOCAB:LEXICON:A1"));
  assert.equal(await isTeacherLed(student.id), false);

  const first = await createPrescription(teacher, { sessionId: past.id, studentId: student.id, itemKeys: ["VOCAB:LEXICON:A1", "CUSTOM:PRACTICE_STUDIO:home", "not-a-real-item"], note: "Bugünkü kelimeleri tekrar et." });
  assert.deepEqual(first, { ok: true, queued: false });
  assert.equal(await isTeacherLed(student.id), true);
  const tasks = await db.studyTask.findMany({ where: { userId: student.id }, orderBy: { position: "asc" } });
  assert.equal(tasks.length, 2, "only the two real items become tasks");
  assert.ok(tasks.every((t) => t.prescriptionId));

  // A second plan waits while the first is unfinished.
  const second = await createPrescription(teacher, { sessionId: past.id, studentId: student.id, itemKeys: ["VOCAB:LEXICON:B1"] });
  assert.deepEqual(second, { ok: true, queued: true });

  // Ticking only some tasks does not open it.
  await completeTask(student.id, tasks[0].id);
  assert.equal(await db.teacherPrescription.count({ where: { studentId: student.id, status: "ACTIVE" } }), 1);
  assert.equal(await db.teacherPrescription.count({ where: { studentId: student.id, status: "QUEUED" } }), 1);

  // The last tick completes the plan and starts the queued one.
  await completeTask(student.id, tasks[1].id);
  const plans = await db.teacherPrescription.findMany({ where: { studentId: student.id }, orderBy: { createdAt: "asc" } });
  assert.deepEqual(plans.map((p) => p.status), ["COMPLETED", "ACTIVE"]);

  // "Planı tamamladım" finishes the rest.
  assert.equal(await finishPrescription(student.id, plans[1].id), true);
  assert.equal(await db.teacherPrescription.count({ where: { studentId: student.id, status: "COMPLETED" } }), 2);

  // The teacher was told; the student was told about each plan that opened.
  assert.ok(await db.notification.findFirst({ where: { userId: teacher.id, title: { contains: "tamamladı" } } }));
  assert.equal(await db.notification.count({ where: { userId: student.id, dedupeKey: { startsWith: "prescription:" } } }), 2);

  // No automatic weekly plan for a teacher-led student.
  const profileLike = { userId: student.id } as Parameters<typeof ensureWeekPlan>[0];
  const today = dayKey(new Date());
  await ensureWeekPlan(profileLike, { id: student.id, role: "STUDENT" }, weekStartOf(today), today);
  assert.equal(await db.studyTask.count({ where: { userId: student.id, prescriptionId: null } }), 0);
});
