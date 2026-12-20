import { test, after } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { db } from "../server/db";
import { apAdminMayOpen, isAdmin, isApAdmin, isApStaff, isOwner, isStaffRole } from "../lib/roles";
import { listAdmins, makeAdmin, removeAdmin, setAdminLevel } from "../server/services/admin-levels.service";
import { addApTeacher, listApTeachers, revokeApTeacher, sendApNotice } from "../server/services/ap-teachers.service";
import { listSuggestions, markSuggestionRead, sendSuggestion } from "../server/services/suggestions.service";
import { requireSeoAdmin } from "../server/services/seo/access";

const url = new URL(process.env.DATABASE_URL!);
if (!["127.0.0.1", "localhost"].includes(url.hostname) || !url.pathname.endsWith("_test")) throw new Error("Requires isolated local *_test database");
after(async () => db.$disconnect());

test("role rules: owner, Level 2, Level 3", () => {
  assert.ok(isOwner("SUPER_ADMIN") && !isOwner("ADMIN") && !isOwner("AP_ADMIN"));
  assert.ok(isAdmin("SUPER_ADMIN") && isAdmin("ADMIN") && !isAdmin("AP_ADMIN") && !isAdmin("TEACHER"));
  assert.ok(isApAdmin("AP_ADMIN") && isApAdmin("ADMIN") && isApAdmin("SUPER_ADMIN") && !isApAdmin("TEACHER"));
  assert.ok(isApStaff("TEACHER") && isApStaff("AP_ADMIN") && !isApStaff("STUDENT"));
  assert.ok(isStaffRole("TEACHER") && !isStaffRole("AP_ADMIN"), "Level 3 is not staff outside AP");
  assert.ok(apAdminMayOpen("/admin/ap") && apAdminMayOpen("/admin/ap/ogretmenler"));
  assert.ok(!apAdminMayOpen("/admin") && !apAdminMayOpen("/admin/students") && !apAdminMayOpen("/admin/apx"));
});

test("only the owner manages admins; levels change and come off cleanly", async () => {
  const tag = randomUUID().slice(0, 8);
  const owner = await db.user.create({ data: { name: "Owner", email: `own-${tag}@example.test`, role: "SUPER_ADMIN" } });
  const level2 = await db.user.create({ data: { name: "L2", email: `l2-${tag}@example.test`, role: "ADMIN" } });
  const student = await db.user.create({ data: { name: "Stu", email: `st-${tag}@example.test` } });

  await assert.rejects(makeAdmin(level2, { name: "X", email: `x-${tag}@example.test`, password: "Long-enough-1", level: "AP_ADMIN", alsoTeaches: false }), /süper yönetici/);
  // Existing account promoted; new account created with a password.
  assert.deepEqual(await makeAdmin(owner, { name: "", email: student.email, level: "AP_ADMIN", alsoTeaches: true }), { id: student.id, created: false });
  const made = await makeAdmin(owner, { name: "New Admin", email: `new-${tag}@example.test`, password: "Long-enough-1", level: "ADMIN", alsoTeaches: false });
  assert.equal(made.created, true);
  await assert.rejects(makeAdmin(owner, { name: "Short", email: `s-${tag}@example.test`, password: "short", level: "ADMIN", alsoTeaches: false }));
  await assert.rejects(makeAdmin(owner, { name: "Bad", email: `b-${tag}@example.test`, password: "Long-enough-1", level: "SUPER_ADMIN", alsoTeaches: false }));
  await assert.rejects(makeAdmin(owner, { name: "", email: owner.email, level: "ADMIN", alsoTeaches: false }), /Süper yönetici/);

  const promoted = await db.user.findUniqueOrThrow({ where: { id: student.id } });
  assert.equal(promoted.role, "AP_ADMIN");
  assert.equal(promoted.alsoTeaches, true);
  assert.ok((await listAdmins(owner)).some((a) => a.id === student.id));

  await setAdminLevel(owner, student.id, "ADMIN", true);
  assert.equal((await db.user.findUniqueOrThrow({ where: { id: student.id } })).role, "ADMIN");
  // A teaching admin stays a teacher; anyone else becomes a student. The owner cannot remove themself.
  await removeAdmin(owner, student.id);
  assert.equal((await db.user.findUniqueOrThrow({ where: { id: student.id } })).role, "TEACHER");
  await removeAdmin(owner, made.id);
  assert.equal((await db.user.findUniqueOrThrow({ where: { id: made.id } })).role, "STUDENT");
  await assert.rejects(removeAdmin(owner, owner.id));
});

test("SEO is the owner's: a Level 2 admin is refused", async () => {
  const tag = randomUUID().slice(0, 8);
  const owner = await db.user.create({ data: { name: "Owner", email: `so-${tag}@example.test`, role: "SUPER_ADMIN", isActive: true } });
  const level2 = await db.user.create({ data: { name: "L2", email: `sl-${tag}@example.test`, role: "ADMIN", isActive: true } });
  await requireSeoAdmin(owner.id);
  await assert.rejects(requireSeoAdmin(level2.id));
});

test("Level 3 admins add and revoke AP teachers only, and send notices to AP people only", async () => {
  const tag = randomUUID().slice(0, 8);
  const apAdmin = await db.user.create({ data: { name: "AP Admin", email: `apa-${tag}@example.test`, role: "AP_ADMIN" } });
  const teacher = await db.user.create({ data: { name: "Plain teacher", email: `t-${tag}@example.test`, role: "TEACHER" } });
  const stranger = await db.user.create({ data: { name: "Outside", email: `o-${tag}@example.test` } });
  const subject = await db.apSubject.create({ data: { name: `AP Test ${tag}`, slug: `ap-test-${tag}` } });
  const apStudent = await db.user.create({ data: { name: "AP Student", email: `aps-${tag}@example.test`, apExams: { create: { subjectId: subject.id } } } });

  await assert.rejects(addApTeacher(teacher, { email: stranger.email, subjectIds: [subject.id] }), /AP yöneticileri/);
  await addApTeacher(apAdmin, { email: stranger.email, subjectIds: [subject.id] });
  assert.equal((await db.user.findUniqueOrThrow({ where: { id: stranger.id } })).role, "TEACHER");
  const listed = await listApTeachers(apAdmin);
  assert.ok(listed.some((r) => r.id === stranger.id && r.subjects.includes(subject.name)));
  assert.ok(!listed.some((r) => r.id === teacher.id), "a teacher outside AP is not listed");
  await assert.rejects(revokeApTeacher(apAdmin, teacher.id), /bulunamadı/);
  await assert.rejects(addApTeacher(apAdmin, { email: apAdmin.email, subjectIds: [subject.id] }), /yönetici hesabı/);

  const sent = await sendApNotice(apAdmin, { audience: "students", subjectId: subject.id, title: "Mock on Friday", body: "Bring a calculator." });
  assert.equal(sent, 1);
  assert.ok(await db.notification.findFirst({ where: { userId: apStudent.id, title: "Mock on Friday" } }));
  await assert.rejects(sendApNotice(apAdmin, { audience: "one", email: teacher.email, title: "Hello", body: "" }), /AP’de/);

  await revokeApTeacher(apAdmin, stranger.id);
  assert.equal((await db.user.findUniqueOrThrow({ where: { id: stranger.id } })).role, "STUDENT");
  assert.equal(await db.userApExam.count({ where: { userId: stranger.id } }), 0);
});

test("suggestions reach the owner only, with a notification and an hourly limit", async () => {
  const tag = randomUUID().slice(0, 8);
  const owner = await db.user.create({ data: { name: "Owner", email: `sgo-${tag}@example.test`, role: "SUPER_ADMIN", isActive: true } });
  const level2 = await db.user.create({ data: { name: "L2", email: `sgl-${tag}@example.test`, role: "ADMIN" } });
  const student = await db.user.create({ data: { name: "Stu", email: `sgs-${tag}@example.test` } });

  await assert.rejects(sendSuggestion(student, { body: "hi" }), /kısa/);
  const id = await sendSuggestion(student, { body: `Please add dark mode ${tag}`, page: "/dashboard" });
  assert.ok(await db.notification.findFirst({ where: { userId: owner.id, dedupeKey: `suggestion:${id}` } }));
  await assert.rejects(listSuggestions(level2), /süper yönetici/);
  const inbox = await listSuggestions(owner, { unreadOnly: true });
  const row = inbox.find((s) => s.id === id);
  assert.equal(row?.role, "STUDENT");
  assert.equal(row?.page, "/dashboard");
  await markSuggestionRead(owner, id, true);
  assert.ok(!(await listSuggestions(owner, { unreadOnly: true })).some((s) => s.id === id));
  for (let i = 0; i < 4; i++) await sendSuggestion(student, { body: `More ideas number ${i} ${tag}` });
  await assert.rejects(sendSuggestion(student, { body: `One too many ${tag}` }), /saat/);
});

test("the make-admin picker lists active AP teachers only", async () => {
  const { listApTeacherCandidates } = await import("../server/services/admin-levels.service");
  const tag = randomUUID().slice(0, 8);
  const owner = await db.user.create({ data: { name: "Owner", email: `pk-o-${tag}@example.test`, role: "SUPER_ADMIN" } });
  const subject = await db.apSubject.create({ data: { name: `AP Pick ${tag}`, slug: `ap-pick-${tag}` } });
  const apTeacher = await db.user.create({ data: { name: "AP Teacher", email: `pk-t-${tag}@example.test`, role: "TEACHER", apExams: { create: { subjectId: subject.id } } } });
  const otherTeacher = await db.user.create({ data: { name: "Other Teacher", email: `pk-x-${tag}@example.test`, role: "TEACHER" } });
  const inactive = await db.user.create({ data: { name: "Gone", email: `pk-g-${tag}@example.test`, role: "TEACHER", isActive: false, apExams: { create: { subjectId: subject.id } } } });
  const student = await db.user.create({ data: { name: "AP Student", email: `pk-s-${tag}@example.test`, apExams: { create: { subjectId: subject.id } } } });
  const ids = (await listApTeacherCandidates(owner)).map((u) => u.id);
  assert.ok(ids.includes(apTeacher.id));
  for (const u of [otherTeacher, inactive, student]) assert.ok(!ids.includes(u.id));
  await assert.rejects(listApTeacherCandidates(apTeacher), /süper yönetici/);
});

test("suggestion screenshots: stored re-encoded, owner-only, gone within 72 hours, text kept", async () => {
  const { purgeOldSuggestionImages, suggestionImageFor } = await import("../server/services/suggestions.service");
  const sharp = (await import("sharp")).default;
  const png = new Uint8Array(await sharp({ create: { width: 2400, height: 1200, channels: 3, background: "#3366cc" } }).png().toBuffer());
  const tag = randomUUID().slice(0, 8);
  const owner = await db.user.create({ data: { name: "Owner", email: `shot-o-${tag}@example.test`, role: "SUPER_ADMIN", isActive: true } });
  const student = await db.user.create({ data: { name: "Stu", email: `shot-s-${tag}@example.test` } });

  await assert.rejects(sendSuggestion(student, { body: `four shots ${tag}`, screenshots: [png, png, png, png] }), /En fazla 3/);
  await assert.rejects(sendSuggestion(student, { body: `not an image ${tag}`, screenshots: [new TextEncoder().encode("hello")] }), /okunabilen/);
  const id = await sendSuggestion(student, { body: `With a screenshot ${tag}`, screenshots: [png] });
  const image = await db.suggestionImage.findFirstOrThrow({ where: { suggestionId: id } });
  assert.equal(image.mime, "image/webp");
  assert.equal(image.width, 1600, "resized");

  assert.ok(await suggestionImageFor(owner, image.id));
  assert.equal(await suggestionImageFor(student, image.id), null, "owner only");
  const in73h = new Date(Date.now() + 73 * 3_600_000);
  assert.equal(await suggestionImageFor(owner, image.id, in73h), null, "refused after 72 hours even before the clean-up");

  assert.equal(await purgeOldSuggestionImages(new Date(Date.now() + 70 * 3_600_000)) >= 0, true);
  assert.ok(await db.suggestionImage.findUnique({ where: { id: image.id } }), "kept at 70 hours");
  await purgeOldSuggestionImages(new Date(Date.now() + 71.5 * 3_600_000));
  assert.equal(await db.suggestionImage.findUnique({ where: { id: image.id } }), null, "deleted after 71 hours");
  assert.ok(await db.suggestion.findUnique({ where: { id } }), "the text stays");
});
