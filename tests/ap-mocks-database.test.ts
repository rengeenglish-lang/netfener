import { after, test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { db } from "../server/db";
import {
  addApExam,
  addQuestion,
  apResults,
  apStanding,
  attemptForMarking,
  createMaterial,
  createMock,
  createMockFromCsv,
  finishSection,
  importQuestionsCsv,
  listMocksForStudent,
  markMultipleChoice,
  markQuestion,
  markingQueue,
  materialsFor,
  mockForEditing,
  mockForStudent,
  myAttempts,
  openMaterial,
  resultForStudent,
  runnerState,
  saveAnswers,
  setMockStatus,
  startAttempt,
  startNextSection,
  submitAttempt,
  updateMock,
  setAccommodation,
  studentReport,
  teacherReport,
  mockForTeacherPreview,
  updateQuestion,
  uploadImage,
  imageForViewer,
  deleteImage,
} from "../server/services/ap.service";
import sharp from "sharp";
import { studentLandingPath } from "../server/services/exam-subsite.service";

const target = new URL(process.env.DATABASE_URL!);
if (!["localhost", "127.0.0.1"].includes(target.hostname) || !target.pathname.endsWith("_test")) throw new Error("Requires an isolated localhost *_test database");

const users: string[] = [];
after(async () => {
  await db.apMock.deleteMany({ where: { ownerTeacherId: { in: users } } });
  await db.apMaterial.deleteMany({ where: { title: { startsWith: "test-material" } } });
  await db.user.deleteMany({ where: { id: { in: users } } });
  await db.$disconnect();
});

async function account(role: "STUDENT" | "TEACHER" | "ADMIN", extra: { planChosenAt?: Date } = {}) {
  const user = await db.user.create({ data: { name: role.toLowerCase(), email: `ap-${randomUUID()}@example.test`, role, ...extra } });
  users.push(user.id);
  return user;
}
const inAMonth = () => new Date(Date.now() + 30 * 86_400_000);
const BIO = "ap-biology";
const CALC = "ap-calculus-ab";

/** A published two-section mock: section 1 has two MCQs, section 2 one written question. */
async function publishedMock(teacher: { id: string; role: string }, admin: { id: string; role: string }, subjectId = BIO) {
  const mock = await createMock(teacher, {
    subjectId,
    title: "Test mock",
    sections: [
      { title: "Multiple choice", directions: "Choose one.", minutes: 30 },
      { title: "Free response", directions: "Write.", minutes: 20 },
    ],
  });
  await addQuestion(teacher, mock.id, { section: 0, type: "MCQ", prompt: "Q1", choices: ["a", "b", "c", "d"], marks: 1 });
  await addQuestion(teacher, mock.id, { section: 0, type: "MCQ", prompt: "Q2", choices: ["a", "b", "c", "d"], answerKey: "C", marks: 1 });
  await addQuestion(teacher, mock.id, { section: 1, type: "FRQ", prompt: "Explain.", marks: 6, wordLimit: 5, rubric: "Mentions osmosis" });
  await setMockStatus(teacher, mock.id, "REVIEW");
  await setMockStatus(admin, mock.id, "PUBLISHED");
  return mock;
}

test("an AP-only student adds subjects without a plan and sees only AP mocks", async () => {
  const student = await account("STUDENT");
  assert.equal((await apStanding(student)).apOnly, false, "nothing added yet");
  await addApExam(student, BIO);
  const standing = await apStanding(student);
  assert.equal(standing.apOnly, true);
  assert.equal(standing.planned, false);
  assert.equal(await studentLandingPath(student.id), "/dashboard/ap", "lands on AP, not on the plan picker");
  assert.deepEqual(await materialsFor(student), { items: [], reason: "ap-only" }, "no Netfener materials");

  const teacher = await account("TEACHER");
  await addApExam(teacher, BIO);
  assert.equal((await apStanding(teacher)).apOnly, false, "teachers are never AP-only students");
});

test("students see only published mocks for subjects they added", async () => {
  const [student, teacher, admin] = await Promise.all([account("STUDENT"), account("TEACHER"), account("ADMIN")]);
  await addApExam(student, BIO);
  const draft = await createMock(teacher, { subjectId: BIO, title: "Draft", sections: [{ title: "S", directions: "", minutes: 10 }] });
  const live = await publishedMock(teacher, admin);
  const otherSubject = await publishedMock(teacher, admin, CALC);

  const ids = (await listMocksForStudent(student)).map((m) => m.id);
  assert.ok(ids.includes(live.id));
  assert.ok(!ids.includes(draft.id), "drafts are hidden");
  assert.ok(!ids.includes(otherSubject.id), "subjects not added are hidden");
  assert.equal(await mockForStudent(student, otherSubject.id), null);
  await assert.rejects(startAttempt(student, otherSubject.id));
  await assert.rejects(startAttempt(student, draft.id));
});

test("teachers cannot publish; an admin approves", async () => {
  const [teacher, admin] = await Promise.all([account("TEACHER"), account("ADMIN")]);
  const mock = await createMock(teacher, { subjectId: BIO, title: "M", sections: [{ title: "S", directions: "", minutes: 10 }] });
  await assert.rejects(setMockStatus(teacher, mock.id, "REVIEW"), /at least one question/);
  await addQuestion(teacher, mock.id, { section: 0, type: "FRQ", prompt: "?" });
  await setMockStatus(teacher, mock.id, "REVIEW");
  await assert.rejects(setMockStatus(teacher, mock.id, "PUBLISHED"), /admin approval/);
  await setMockStatus(admin, mock.id, "PUBLISHED");
  assert.equal((await db.apMock.findUniqueOrThrow({ where: { id: mock.id } })).status, "PUBLISHED");
});

test("the exam screen never receives answer keys, rubrics or other sections", async () => {
  const [student, teacher, admin] = await Promise.all([account("STUDENT"), account("TEACHER"), account("ADMIN")]);
  await addApExam(student, BIO);
  const mock = await publishedMock(teacher, admin);
  const attemptId = await startAttempt(student, mock.id);
  assert.equal(await startAttempt(student, mock.id), attemptId, "starting again resumes");

  const state = await runnerState(student, attemptId);
  assert.equal(state.questions.length, 2, "only the open section");
  const json = JSON.stringify(state);
  assert.ok(!json.includes("answerKey") && !json.includes("Mentions osmosis") && !json.includes("Explain."));

  const stranger = await account("STUDENT");
  await assert.rejects(runnerState(stranger, attemptId), "another student cannot open it");
});

test("one attempt at a time; closed sections lock; time runs out on the server", async () => {
  const [student, teacher, admin] = await Promise.all([account("STUDENT"), account("TEACHER"), account("ADMIN")]);
  await addApExam(student, BIO);
  const a = await publishedMock(teacher, admin);
  const b = await publishedMock(teacher, admin);
  const attemptId = await startAttempt(student, a.id);
  await assert.rejects(startAttempt(student, b.id), /in progress/);

  const [q1] = (await runnerState(student, attemptId)).questions;
  await saveAnswers(student, attemptId, [{ questionId: q1.id, response: "z" }]);
  assert.equal((await runnerState(student, attemptId)).answers[q1.id], undefined, "not a choice");
  await saveAnswers(student, attemptId, [{ questionId: q1.id, response: "b", flagged: true }]);
  assert.deepEqual((await runnerState(student, attemptId)).answers[q1.id], { response: "B", flagged: true });

  await finishSection(student, attemptId);
  const onBreak = await runnerState(student, attemptId);
  assert.equal(onBreak.sectionEndsAt, null, "break screen");
  assert.equal(onBreak.questions.length, 0);
  await assert.rejects(saveAnswers(student, attemptId, [{ questionId: q1.id, response: "A" }]), /closed/);

  await startNextSection(student, attemptId);
  const second = await runnerState(student, attemptId);
  assert.equal(second.sectionIndex, 1);
  const frq = second.questions[0];
  await saveAnswers(student, attemptId, [{ questionId: q1.id, response: "A" }]);
  assert.equal((await db.apAttemptAnswer.findUniqueOrThrow({ where: { attemptId_questionId: { attemptId, questionId: q1.id } } })).response, "B", "section 1 stays locked");
  await saveAnswers(student, attemptId, [{ questionId: frq.id, response: "one two three four five six seven" }]);
  assert.equal((await db.apAttemptAnswer.findUniqueOrThrow({ where: { attemptId_questionId: { attemptId, questionId: frq.id } } })).response, "one two three four five", "word limit");

  // The clock ran out long ago: the next request submits it.
  await db.apAttempt.update({ where: { id: attemptId }, data: { sectionEndsAt: new Date(Date.now() - 120_000) } });
  assert.equal((await runnerState(student, attemptId)).status, "SUBMITTED");
  await assert.rejects(saveAnswers(student, attemptId, [{ questionId: frq.id, response: "late" }]));
  const kinds = (await db.apAttemptEvent.findMany({ where: { attemptId } })).map((e) => e.kind);
  for (const k of ["start", "autosave", "section", "submit"]) assert.ok(kinds.includes(k), `logs ${k}`);
});

test("Değerlendir marks every submitted attempt's MCQs; written answers are marked by hand", async () => {
  const [s1, s2, teacher, otherTeacher, admin] = await Promise.all([account("STUDENT"), account("STUDENT"), account("TEACHER"), account("TEACHER"), account("ADMIN")]);
  const mock = await publishedMock(teacher, admin);
  const attempts: string[] = [];
  for (const [student, choice] of [[s1, "C"], [s2, "A"]] as const) {
    await addApExam(student, BIO);
    const id = await startAttempt(student, mock.id);
    const qs = (await runnerState(student, id)).questions;
    await saveAnswers(student, id, [{ questionId: qs[1].id, response: choice }]);
    await submitAttempt(student, id);
    attempts.push(id);
  }
  assert.equal((await myAttempts(s1))[0].score, null, "no score before marking");

  // Other teachers see nothing of it.
  assert.equal((await markingQueue(otherTeacher)).length, 0);
  await assert.rejects(attemptForMarking(otherTeacher, attempts[0]));
  await assert.rejects(markMultipleChoice(otherTeacher, mock.id));
  await assert.rejects(mockForEditing(otherTeacher, mock.id));
  assert.equal((await markingQueue(teacher)).length, 2);

  // Q1 has no key yet: the teacher enters it, then marks.
  await assert.rejects(markMultipleChoice(teacher, mock.id), /no correct answer/);
  const q1 = (await mockForEditing(teacher, mock.id)).questions[0];
  await updateQuestion(teacher, q1.id, { section: 0, type: "MCQ", prompt: "Q1", choices: ["a", "b", "c", "d"], answerKey: "B", marks: 1 });
  await assert.rejects(updateQuestion(teacher, q1.id, { section: 0, type: "MCQ", prompt: "Q1", choices: ["a", "b"], answerKey: "B", marks: 1 }), "choices are fixed once started");
  assert.deepEqual(await markMultipleChoice(teacher, mock.id), { attempts: 2, finished: 0 });

  const forMarking = await attemptForMarking(teacher, attempts[0]);
  assert.deepEqual(forMarking.items.map((i) => i.score), [0, 1, null]);
  const frq = forMarking.items[2];
  await assert.rejects(markQuestion(teacher, attempts[0], frq.id, 7), "above the question's marks");
  await assert.rejects(markQuestion(teacher, attempts[0], forMarking.items[0].id, 1), /Mark/);
  assert.equal(await markQuestion(teacher, attempts[0], frq.id, 4, "Good"), true);

  const result = await resultForStudent(s1, attempts[0]);
  assert.equal(result.status, "MARKED");
  assert.equal(result.score, 5);
  assert.equal(result.maxScore, 8);
  assert.ok(!JSON.stringify(result).includes("answerKey") && !JSON.stringify(result).includes("osmosis"), "no keys or rubric in results");
  assert.equal((await myAttempts(s1))[0].score, 5);
  const note = await db.notification.findFirst({ where: { userId: s1.id, dedupeKey: `ap-marked:${attempts[0]}` } });
  assert.ok(note && !/\d/.test(note.body ?? ""), "notified, without the score");
  assert.equal((await resultForStudent(s2, attempts[1])).status, "SUBMITTED", "s2's written answer still waits");
  await assert.rejects(resultForStudent(s2, attempts[0]), "never another student's result");

  // Results: only the fully marked attempt, only for the mock's owner.
  const results = await apResults(teacher, { mockId: mock.id });
  assert.deepEqual(results.map((r) => [r.id, r.score, r.maxScore, r.percent]), [[attempts[0], 5, 8, 63]]);
  assert.equal((await apResults(otherTeacher, { mockId: mock.id })).length, 0);
  assert.equal((await apResults(s1)).length, 0, "students get nothing");
  assert.equal((await apResults(teacher, { mockId: mock.id, from: new Date(Date.now() + 86_400_000) })).length, 0, "date filter");
});

test("materials: free flag, paid plans, teachers see free ones and their own", async () => {
  const [admin, teacher, otherTeacher] = await Promise.all([account("ADMIN"), account("TEACHER"), account("TEACHER")]);
  const free = await createMaterial(admin, { subjectId: BIO, title: "test-material free", url: "https://example.test/free", isFree: true });
  const paid = await createMaterial(admin, { subjectId: BIO, title: "test-material paid", url: "https://example.test/paid", isFree: false });
  const mine = await createMaterial(admin, { subjectId: BIO, title: "test-material teacher", url: "https://example.test/own", isFree: false, ownerTeacherId: teacher.id });
  await assert.rejects(createMaterial(teacher, { subjectId: BIO, title: "x", url: "https://x.test", isFree: true }), "only admins manage materials");

  const teacherIds = (await materialsFor(teacher)).items.map((m) => m.id);
  assert.ok(teacherIds.includes(free.id) && teacherIds.includes(mine.id) && !teacherIds.includes(paid.id));
  assert.ok(!(await materialsFor(otherTeacher)).items.some((m) => m.id === mine.id), "not another teacher's");
  assert.equal(await openMaterial(otherTeacher, paid.id), null);

  const freePlan = await account("STUDENT", { planChosenAt: new Date() });
  await addApExam(freePlan, BIO);
  const seen = await materialsFor(freePlan);
  assert.equal(seen.reason, "upgrade");
  assert.equal(seen.items.find((m) => m.id === free.id)?.open, true);
  assert.equal(seen.items.find((m) => m.id === paid.id)?.open, false);
  assert.equal(await openMaterial(freePlan, paid.id), null);
  assert.equal(await openMaterial(freePlan, free.id), "https://example.test/free");

  // A paid plan opens everything; when it ends the materials lock again at once.
  const sub = await db.planSubscription.create({ data: { userId: freePlan.id, tier: "CIRAK", expiresAt: inAMonth() } });
  assert.equal(await openMaterial(freePlan, paid.id), "https://example.test/paid");
  await db.planSubscription.update({ where: { id: sub.id }, data: { expiresAt: new Date(Date.now() - 1000) } });
  assert.equal((await apStanding(freePlan)).paid, false);
  assert.equal(await openMaterial(freePlan, paid.id), null);
});

test("CSV import adds all questions or none", async () => {
  const teacher = await account("TEACHER");
  const mock = await createMock(teacher, { subjectId: CALC, title: "CSV", sections: [{ title: "A", directions: "", minutes: 10 }], calculator: true });
  assert.equal(mock.calculator, true, "calculator allowed for math subjects");
  const bad = await importQuestionsCsv(teacher, mock.id, "section,type,prompt,choiceA,choiceB,answer\n1,MCQ,Q,x,y,A\n2,MCQ,Q,x,y,A\n");
  assert.equal(bad.added, 0);
  assert.match(bad.errors[0], /Line 3/);
  const good = await importQuestionsCsv(teacher, mock.id, 'section,type,prompt,choiceA,choiceB,answer,marks\n1,MCQ,"What is 2+2, roughly?",4,5,A,2\n1,FRQ,Show your work,,,,3\n');
  assert.deepEqual(good, { added: 2, errors: [] });
  const qs = (await mockForEditing(teacher, mock.id)).questions;
  assert.equal(qs[0].prompt, "What is 2+2, roughly?");
  assert.equal(qs[0].answerKey, "A");
  assert.equal(qs[1].marks, 3);
});

test("a dropped CSV makes a whole draft mock, or nothing", async () => {
  const [teacher, student] = await Promise.all([account("TEACHER"), account("STUDENT")]);
  await assert.rejects(createMockFromCsv(student, { subjectId: CALC, title: "x", csv: "section,type,prompt\n1,FRQ,a\n" }));
  const before = await db.apMock.count({ where: { ownerTeacherId: teacher.id } });
  const bad = await createMockFromCsv(teacher, { subjectId: CALC, title: "Bad", csv: "section,type,prompt,choiceA\n1,MCQ,Q,x\n" });
  assert.equal(bad.mockId, null);
  assert.match(bad.errors[0], /Line 2/);
  assert.equal(await db.apMock.count({ where: { ownerTeacherId: teacher.id } }), before, "nothing created");
  const good = await createMockFromCsv(teacher, { subjectId: CALC, title: "Unit 3", csv: 'section,type,prompt,choiceA,choiceB,answer,sectionMinutes\n1,MCQ,"2+2, roughly?",4,5,A,30\n1,MCQ,Q2,x,y,,\n2,FRQ,Show work,,,,\n' });
  assert.equal(good.added, 3);
  const mock = await mockForEditing(teacher, good.mockId!);
  assert.equal(mock.status, "DRAFT");
  assert.equal(mock.title, "Unit 3");
  assert.deepEqual(mock.sections.map((s) => [s.title, s.minutes]), [["Section I: Multiple choice", 30], ["Section II: Free response", 15]]);
  assert.equal(mock.timeLimitMinutes, 45);
  assert.deepEqual(mock.questions.map((q) => [q.section, q.order, q.type]), [[0, 0, "MCQ"], [0, 1, "MCQ"], [1, 0, "FRQ"]]);
  assert.equal(mock.questions[0].answerKey, "A");
});

test("images: uploaded to a mock, shown only to its owner, admins and students who took it", async () => {
  const [teacher, otherTeacher, admin, student, outsider] = await Promise.all([account("TEACHER"), account("TEACHER"), account("ADMIN"), account("STUDENT"), account("STUDENT")]);
  const mock = await publishedMock(teacher, admin);
  const png = new Uint8Array(await sharp({ create: { width: 2400, height: 1200, channels: 3, background: "#3366cc" } }).png().toBuffer());
  const { id } = await uploadImage(teacher, mock.id, { bytes: png, alt: "Blue rectangle" });
  const row = await db.apImage.findUniqueOrThrow({ where: { id } });
  assert.equal(row.width, 1600, "resized to at most 1600 px wide");
  assert.equal(row.mime, "image/webp");
  await assert.rejects(uploadImage(otherTeacher, mock.id, { bytes: png, alt: "x" }));
  await assert.rejects(uploadImage(teacher, mock.id, { bytes: new Uint8Array([1, 2, 3]), alt: "x" }), /not an image/);

  // A question may only use images from its own mock.
  const other = await createMock(otherTeacher, { subjectId: BIO, title: "Other", sections: [{ title: "S", directions: "", minutes: 5 }] });
  await assert.rejects(addQuestion(otherTeacher, other.id, { section: 0, type: "FRQ", prompt: "?", imageId: id }), /uploaded to this mock/);

  assert.ok(await imageForViewer(teacher, id));
  assert.ok(await imageForViewer(admin, id));
  assert.equal(await imageForViewer(otherTeacher, id), null);
  assert.equal(await imageForViewer(student, id), null, "not before starting the mock");
  await addApExam(student, BIO);
  await startAttempt(student, mock.id);
  assert.ok(await imageForViewer(student, id));
  assert.equal(await imageForViewer(outsider, id), null);

  // Passage and image reach the exam screen with the question.
  const q = (await mockForEditing(teacher, mock.id)).questions[0];
  await updateQuestion(teacher, q.id, { section: 0, type: "MCQ", prompt: "Q1", choices: ["a", "b", "c", "d"], marks: 1, stimulus: "Read this passage.", imageId: id });
  const attempt = await db.apAttempt.findFirstOrThrow({ where: { userId: student.id } });
  const state = await runnerState(student, attempt.id);
  assert.equal(state.questions[0].stimulus, "Read this passage.");
  assert.equal(state.questions[0].image?.alt, "Blue rectangle");
  await assert.rejects(deleteImage(teacher, id), /used in the mock/);
});

test("reference sheet reaches the exam screen", async () => {
  const [teacher, admin, student] = await Promise.all([account("TEACHER"), account("ADMIN"), account("STUDENT")]);
  const mock = await publishedMock(teacher, admin, CALC);
  const sections = [{ title: "Multiple choice", directions: "Choose one.", minutes: 30 }, { title: "Free response", directions: "Write.", minutes: 20 }];
  await updateMock(teacher, mock.id, { subjectId: CALC, title: "Test mock", sections, reference: "d/dx sin x = cos x" });
  await addApExam(student, CALC);
  const state = await runnerState(student, await startAttempt(student, mock.id));
  assert.deepEqual(state.reference, { text: "d/dx sin x = cos x", image: null });
});

test("timed break: the next section starts by itself when the break ends", async () => {
  const [teacher, admin, student] = await Promise.all([account("TEACHER"), account("ADMIN"), account("STUDENT")]);
  const mock = await publishedMock(teacher, admin);
  await addApExam(student, BIO);
  const attemptId = await startAttempt(student, mock.id);
  await finishSection(student, attemptId);
  const onBreak = await runnerState(student, attemptId);
  assert.equal(onBreak.sectionEndsAt, null);
  assert.ok(onBreak.breakEndsAt && Math.abs(new Date(onBreak.breakEndsAt).getTime() - Date.now() - 10 * 60_000) < 5_000, "10-minute break by default");

  const ended = new Date(Date.now() - 60_000);
  await db.apAttempt.update({ where: { id: attemptId }, data: { breakEndsAt: ended } });
  const resumed = await runnerState(student, attemptId);
  assert.equal(resumed.sectionIndex, 1);
  assert.equal(resumed.breakEndsAt, null);
  assert.equal(new Date(resumed.sectionEndsAt!).getTime(), ended.getTime() + 20 * 60_000, "the section clock runs from the end of the break");
  assert.equal(resumed.questions.length, 1);
});

test("accommodations: admins set extra time and read-aloud; section clocks include the extra time", async () => {
  const [teacher, admin, student] = await Promise.all([account("TEACHER"), account("ADMIN"), account("STUDENT")]);
  await assert.rejects(setAccommodation(teacher, { email: student.email, extraTimePercent: 50, textToSpeech: true }), "teachers cannot");
  await assert.rejects(setAccommodation(admin, { email: student.email, extraTimePercent: 30, textToSpeech: false }), /0%, 50% or 100%/);
  await assert.rejects(setAccommodation(admin, { email: teacher.email, extraTimePercent: 50, textToSpeech: false }), /No student/);
  await setAccommodation(admin, { email: student.email.toUpperCase(), extraTimePercent: 50, textToSpeech: true });

  const mock = await publishedMock(teacher, admin);
  await addApExam(student, BIO);
  const before = Date.now();
  const state = await runnerState(student, await startAttempt(student, mock.id));
  assert.equal(state.textToSpeech, true);
  assert.equal(state.sections[0].minutes, 45, "30 minutes + 50%");
  const ends = new Date(state.sectionEndsAt!).getTime() - before;
  assert.ok(Math.abs(ends - 45 * 60_000) < 5_000, "the server clock has the extra time");

  await setAccommodation(admin, { email: student.email, extraTimePercent: 0, textToSpeech: false });
  assert.equal(await db.apAccommodation.count({ where: { userId: student.id } }), 0, "cleared");
});

test("reports: students per AP exam, teachers over their own mocks; teachers try their own mock", async () => {
  const [teacher, otherTeacher, admin, student] = await Promise.all([account("TEACHER"), account("TEACHER"), account("ADMIN"), account("STUDENT")]);
  const mock = await publishedMock(teacher, admin);
  await Promise.all([addApExam(student, BIO), addApExam(teacher, BIO), addApExam(otherTeacher, BIO)]);
  const id = await startAttempt(student, mock.id);
  const [, q2] = (await runnerState(student, id)).questions;
  await saveAnswers(student, id, [{ questionId: q2.id, response: "C" }]);
  await submitAttempt(student, id);

  let [row] = await studentReport(student);
  assert.deepEqual({ taken: row.taken, waiting: row.waiting, average: row.average }, { taken: 1, waiting: 1, average: null });
  let [t] = await teacherReport(teacher);
  assert.deepEqual({ mocks: t.mocks, published: t.published, students: t.students, waiting: t.waiting }, { mocks: 1, published: 1, students: 1, waiting: 1 });
  assert.equal((await teacherReport(otherTeacher))[0].students, 0, "only their own mocks count");

  const q1 = (await mockForEditing(teacher, mock.id)).questions[0];
  await updateQuestion(teacher, q1.id, { section: 0, type: "MCQ", prompt: "Q1", choices: ["a", "b", "c", "d"], answerKey: "A", marks: 1 });
  await markMultipleChoice(teacher, mock.id);
  const frq = (await attemptForMarking(teacher, id)).items[2];
  await markQuestion(teacher, id, frq.id, 3);
  [row] = await studentReport(student);
  assert.equal(row.average, 50, "4 of 8 marks");
  [t] = await teacherReport(teacher);
  assert.equal(t.average, 50);

  const preview = await mockForTeacherPreview(teacher, mock.id);
  assert.equal(preview.questions.length, 2);
  assert.ok(!JSON.stringify(preview).includes("answerKey") && !JSON.stringify(preview).includes("osmosis"), "no keys or rubric");
  await assert.rejects(mockForTeacherPreview(otherTeacher, mock.id));
  await assert.rejects(mockForTeacherPreview(student, mock.id));
});

test("choices can be pictures: graphs line up with their letters and reach every screen", async () => {
  const [teacher, admin] = await Promise.all([account("TEACHER"), account("ADMIN")]);
  const mock = await createMock(teacher, { subjectId: CALC, title: "Graphs", sections: [{ title: "S", directions: "", minutes: 5 }] });
  const png = new Uint8Array(await sharp({ create: { width: 200, height: 100, channels: 3, background: "#cc3366" } }).png().toBuffer());
  const [a, c] = [(await uploadImage(teacher, mock.id, { bytes: png, alt: "Graph A" })).id, (await uploadImage(teacher, mock.id, { bytes: png, alt: "Graph C" })).id];
  // B is text only, D is blank and dropped; A and C are pictures without text.
  await addQuestion(teacher, mock.id, { section: 0, type: "MCQ", prompt: "Which could be the graph of f?", choices: ["", "None of these", "", ""], choiceImageIds: [a, null, c, null], answerKey: "A" });
  const q = (await mockForEditing(teacher, mock.id)).questions[0];
  assert.deepEqual(q.choices, ["", "None of these", ""]);
  assert.deepEqual(q.choiceImageIds, [a, null, c]);
  const preview = await mockForTeacherPreview(teacher, mock.id);
  assert.deepEqual(preview.questions[0][0].choiceImages?.map((i) => i?.alt ?? null), ["Graph A", null, "Graph C"]);
  await assert.rejects(deleteImage(teacher, c), /used in the mock/, "a picture used on a choice cannot be deleted");
  // Images from another mock are refused on choices too.
  const other = await createMock(teacher, { subjectId: CALC, title: "Other", sections: [{ title: "S", directions: "", minutes: 5 }] });
  await assert.rejects(addQuestion(teacher, other.id, { section: 0, type: "MCQ", prompt: "?", choices: ["x", ""], choiceImageIds: [null, a] }), /uploaded to this mock/);
  void admin;
});
