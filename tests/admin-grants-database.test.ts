import { test, after } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { db } from "../server/db";
import { grantProductToUser, revokeAdminGrant, listStudentAccess, PREMIUM_SLUG } from "../server/services/admin-grants.service";
import { getAccessGrants, hasCourseAccess } from "../server/services/access.service";

const url = new URL(process.env.DATABASE_URL!);
if (!["127.0.0.1", "localhost"].includes(url.hostname) || !url.pathname.endsWith("_test")) throw new Error("Requires isolated local *_test database");
after(async () => db.$disconnect());

async function fixture() {
  const stamp = randomUUID();
  const admin = await db.user.create({ data: { name: "Admin", email: `a${stamp}@example.test`, role: "ADMIN" } });
  const teacher = await db.user.create({ data: { name: "Teacher", email: `t${stamp}@example.test`, role: "TEACHER" } });
  const student = await db.user.create({ data: { name: "Student", email: `s${stamp}@example.test` } });
  const course = await db.product.create({ data: { slug: `c-${stamp}`, title: "Kayıtlı YDS kursu", category: "STUDY_PACKAGE", basePrice: 990, salePrice: 990, isPublished: false, course: { create: {} } }, include: { course: true } });
  const group = await db.product.create({ data: { slug: `g-${stamp}`, title: "YDS hazırlık grubu", category: "PREP_GROUP", basePrice: 1990, salePrice: 1990, course: { create: {} } }, include: { course: true } });
  const book = await db.product.create({ data: { slug: `b-${stamp}`, title: "PDF kitap", category: "BOOK", basePrice: 300, salePrice: 300, book: { create: { format: "PDF", author: "Netfener" } } } });
  const programme = await db.product.create({ data: { slug: `p-${stamp}`, title: "Program", category: "PREP_GROUP", basePrice: 1990, salePrice: 1990, course: { create: { curriculumKey: `k-${stamp}`, curriculumTargetMinutes: 15000 } } } });
  return { admin, teacher, student, course, group, book, programme };
}

test("an admin can give a student products without payment, and take only those grants back", async () => {
  const { admin, teacher, student, course, group, book, programme } = await fixture();

  await assert.rejects(grantProductToUser(teacher.id, student.id, { productId: course.id }), /yönetici/);
  await assert.rejects(grantProductToUser(admin.id, student.id, { productId: programme.id }), /program/);
  assert.equal(await hasCourseAccess(student.id, course.course!.id), false);

  const granted = await grantProductToUser(admin.id, student.id, { productId: course.id, note: "burs" });
  assert.equal(await hasCourseAccess(student.id, course.course!.id), true);
  const order = await db.order.findUniqueOrThrow({ where: { id: granted.orderId }, include: { payment: true } });
  assert.equal(order.status, "PAID");
  assert.equal(Number(order.total), 0);
  assert.equal(order.payment?.provider, "ADMIN_GRANT");
  assert.equal(await db.invoice.count({ where: { orderId: order.id } }), 0);
  assert.equal(await db.commercialAudit.count({ where: { targetId: order.id, action: "ADMIN_GRANT", actorId: admin.id } }), 1);

  // Group lessons: 3 months of paid-through time.
  await grantProductToUser(admin.id, student.id, { productId: group.id, quantity: 3 });
  const enrollment = await db.enrollment.findUniqueOrThrow({ where: { userId_courseId: { userId: student.id, courseId: group.course!.id } } });
  assert.ok(enrollment.paidThrough && enrollment.paidThrough.getTime() > Date.now() + 80 * 86400000);

  // E-book: a PAID order holding the book is the access.
  const bookGrant = await grantProductToUser(admin.id, student.id, { productId: book.id });
  assert.equal(await db.orderItem.count({ where: { order: { userId: student.id, status: "PAID" }, productId: book.id } }), 1);

  // Premium: two months, then two more stack after the first.
  const premium = await grantProductToUser(admin.id, student.id, { productId: PREMIUM_SLUG, quantity: 2 });
  await grantProductToUser(admin.id, student.id, { productId: PREMIUM_SLUG, quantity: 2 });
  const memberships = await db.membershipSubscription.findMany({ where: { userId: student.id }, orderBy: { startsAt: "asc" } });
  assert.equal(memberships.length, 2);
  assert.equal(memberships[1].startsAt.getTime(), memberships[0].expiresAt.getTime());
  assert.ok((await getAccessGrants(student.id)).some((g) => g.capability === "PREMIUM_SIMULATIONS"));

  const rows = await listStudentAccess(student.id);
  assert.ok(rows.length >= 5 && rows.every((r) => r.granted));

  // Revoking takes back exactly that grant.
  await assert.rejects(revokeAdminGrant(teacher.id, granted.orderId), /yönetici/);
  await revokeAdminGrant(admin.id, granted.orderId);
  assert.equal(await hasCourseAccess(student.id, course.course!.id), false);
  assert.equal((await db.enrollment.findUniqueOrThrow({ where: { userId_courseId: { userId: student.id, courseId: group.course!.id } } })).status, "ACTIVE");
  await revokeAdminGrant(admin.id, bookGrant.orderId);
  assert.equal(await db.orderItem.count({ where: { order: { userId: student.id, status: "PAID" }, productId: book.id } }), 0);
  await revokeAdminGrant(admin.id, premium.orderId);
  assert.equal((await db.membershipSubscription.findFirstOrThrow({ where: { orderItem: { orderId: premium.orderId } } })).revokedAt !== null, true);
  assert.equal((await getAccessGrants(student.id)).some((g) => g.capability === "PREMIUM_SIMULATIONS"), false, "the second grant only starts when the first would have ended");

  // A paid order can't be revoked here.
  const paid = await db.order.create({ data: { userId: student.id, status: "PAID", subtotal: 10, total: 10, payment: { create: { provider: "PAYPAL", amount: 10, status: "SUCCEEDED" } } } });
  await assert.rejects(revokeAdminGrant(admin.id, paid.id), /Yalnızca yönetici/);
});
