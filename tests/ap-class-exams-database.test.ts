import { after, test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { db } from "../server/db";
import { addStudentsByEmail, createCourse } from "../server/services/ap-courses.service";
import { examHeartbeat, listMocksForStudent, reportPointer, reportViolation, runnerState } from "../server/services/ap.service";
import {
  addTime,
  alertStudent,
  announce,
  classExamsForStudent,
  createAssignment,
  endLive,
  examRoomUrl,
  lobbyFor,
  monitor,
  setCourseMeetingUrl,
  startClassExam,
  startLive,
  stopStudent,
  watchStudent,
} from "../server/services/ap-class-exams.service";

const target = new URL(process.env.DATABASE_URL!);
if (!["localhost", "127.0.0.1"].includes(target.hostname) || !target.pathname.endsWith("_test")) throw new Error("Requires an isolated localhost *_test database");

const users: string[] = [];
after(async () => {
  await db.apMock.deleteMany({ where: { ownerTeacherId: { in: users } } });
  await db.user.deleteMany({ where: { id: { in: users } } });
  await db.$disconnect();
});

async function account(role: "STUDENT" | "TEACHER") {
  const user = await db.user.create({ data: { name: `${role.toLowerCase()} ${randomUUID().slice(0, 4)}`, email: `ace-${randomUUID()}@example.test`, role, emailVerifiedAt: new Date() } });
  users.push(user.id);
  return user;
}

const BIO = "ap-biology";

/** A teacher, a class with two students, and a published one-section mock. */
async function classroom() {
  const teacher = await account("TEACHER");
  const course = await createCourse(teacher, { subjectId: BIO, name: "Bio 1A" });
  const [ada, ben] = await Promise.all([account("STUDENT"), account("STUDENT")]);
  await addStudentsByEmail(teacher, course.id, `${ada.email}\n${ben.email}`);
  const mock = await db.apMock.create({ data: { ownerTeacherId: teacher.id, subjectId: BIO, title: `Unit test ${randomUUID().slice(0, 4)}`, status: "PUBLISHED", sections: [{ title: "Part A", directions: "", minutes: 30 }] } });
  await db.apMockQuestion.createMany({ data: [1, 2].map((order) => ({ mockId: mock.id, section: 0, type: "MCQ" as const, prompt: `Q${order}`, choices: ["a", "b", "c", "d"], answerKey: "A", order })) });
  return { teacher, course, ada, ben, mock };
}

test("live exam: lobby, teacher starts, monitor sees each student, adds time, messages, ends for everyone", async () => {
  const { teacher, course, ada, ben, mock } = await classroom();
  const exam = await createAssignment(teacher, course.id, { mockId: mock.id, mode: "LIVE", classOnly: true });
  // Class-only: not in the students' general mock list.
  assert.ok(!(await listMocksForStudent(ada)).some((m) => m.id === mock.id));
  assert.equal((await classExamsForStudent(ada))[0].state, "waiting");
  await assert.rejects(startClassExam(ada, exam.id), /not started/);

  await startLive(teacher, exam.id);
  const attemptId = await startClassExam(ada, exam.id);
  assert.equal(await startClassExam(ada, exam.id), attemptId, "starting again resumes");
  await examHeartbeat(ada, attemptId, 2);
  await reportViolation(ada, attemptId, "fullscreen");
  await reportViolation(ada, attemptId, "blocked");

  let view = await monitor(teacher, exam.id);
  const row = view.students.find((s) => s.id === ada.id)!;
  assert.deepEqual({ status: row.status, online: row.online, section: row.section, q: row.currentQuestion, fs: row.fullscreenExits, blocked: row.blockedActions }, { status: "writing", online: true, section: 1, q: 2, fs: 1, blocked: 1 });
  assert.equal(view.students.find((s) => s.id === ben.id)!.status, "not-started");

  const before = (await db.apAttempt.findUniqueOrThrow({ where: { id: attemptId } })).sectionEndsAt!.getTime();
  assert.equal(await addTime(teacher, exam.id, 10), 1);
  assert.equal((await db.apAttempt.findUniqueOrThrow({ where: { id: attemptId } })).sectionEndsAt!.getTime() - before, 10 * 60_000);

  await announce(teacher, exam.id, "10 minutes left");
  assert.equal((await examHeartbeat(ada, attemptId, 2)).classExam?.announcement, "10 minutes left");
  assert.equal((await runnerState(ada, attemptId)).classExam?.mode, "LIVE");

  await endLive(teacher, exam.id);
  view = await monitor(teacher, exam.id);
  assert.equal(view.state, "closed");
  assert.equal(view.students.find((s) => s.id === ada.id)!.status, "submitted", "ending submits running exams");
  await assert.rejects(startClassExam(ben, exam.id), /closed/);
  await assert.rejects(startClassExam(ada, exam.id), /already submitted/);
});

test("self-paced exam: opens in its window, the deadline submits what is done", async () => {
  const { teacher, course, ada, mock } = await classroom();
  await assert.rejects(createAssignment(teacher, course.id, { mockId: mock.id, mode: "SELF_PACED" }), /deadline/);
  await assert.rejects(createAssignment(teacher, course.id, { mockId: mock.id, mode: "SELF_PACED", dueAt: new Date(Date.now() - 60_000) }), /future/);
  const later = await createAssignment(teacher, course.id, { mockId: mock.id, mode: "SELF_PACED", opensAt: new Date(Date.now() + 3_600_000), dueAt: new Date(Date.now() + 7_200_000) });
  assert.equal((await lobbyFor(ada, later.id)).state, "scheduled");
  await assert.rejects(startClassExam(ada, later.id), /not open/);

  const dueAt = new Date(Date.now() + 15 * 60_000);
  const exam = await createAssignment(teacher, course.id, { mockId: mock.id, mode: "SELF_PACED", dueAt });
  const attemptId = await startClassExam(ada, exam.id);
  const state = await runnerState(ada, attemptId);
  assert.equal(state.sectionEndsAt, dueAt.toISOString(), "the clock never runs past the deadline");
  assert.equal(state.classExam?.stopAt, dueAt.toISOString());

  // The deadline passes: the attempt is submitted the next time anyone looks.
  await db.apAttempt.update({ where: { id: attemptId }, data: { stopAt: new Date(Date.now() - 5 * 60_000) } });
  assert.equal((await lobbyFor(ada, exam.id)).attempt?.status, "SUBMITTED");
});

test("the call link never reaches the student's page; only class members are forwarded to it", async () => {
  const { teacher, course, ada, mock } = await classroom();
  await assert.rejects(setCourseMeetingUrl(teacher, course.id, "zoom.us/j/1"), /https/);
  await setCourseMeetingUrl(teacher, course.id, "https://meet.jit.si/netfener-bio-1a");
  const exam = await createAssignment(teacher, course.id, { mockId: mock.id, mode: "LIVE" });
  const lobby = await lobbyFor(ada, exam.id);
  assert.equal(lobby.hasMeeting, true);
  assert.ok(!JSON.stringify(lobby).includes("jit.si"), "the lobby data has no link");
  assert.equal(await examRoomUrl(ada, exam.id), "https://meet.jit.si/netfener-bio-1a");
  const outsider = await account("STUDENT");
  assert.equal(await examRoomUrl(outsider, exam.id), null);
  await assert.rejects(lobbyFor(outsider, exam.id), /not found/);
  // An exam's own link wins over the class link.
  const own = await createAssignment(teacher, course.id, { mockId: mock.id, mode: "LIVE", meetingUrl: "https://zoom.us/j/123" });
  assert.equal(await examRoomUrl(ada, own.id), "https://zoom.us/j/123");
});

test("only the class's teacher runs its exams; one student can be stopped", async () => {
  const { teacher, course, ada, mock } = await classroom();
  const stranger = await account("TEACHER");
  await assert.rejects(createAssignment(stranger, course.id, { mockId: mock.id, mode: "LIVE" }), /not found/);
  const exam = await createAssignment(teacher, course.id, { mockId: mock.id, mode: "LIVE" });
  await assert.rejects(monitor(stranger, exam.id), /not found/);
  await assert.rejects(startLive(stranger, exam.id), /not found/);
  await startLive(teacher, exam.id);
  await startClassExam(ada, exam.id);
  await stopStudent(teacher, exam.id, ada.id);
  assert.equal((await monitor(teacher, exam.id)).students.find((s) => s.id === ada.id)!.status, "submitted");
});

test("watching one student: their pointer streams only while watched, the teacher sees the question and answer, warnings reach the screen", async () => {
  const { teacher, course, ada, mock } = await classroom();
  const exam = await createAssignment(teacher, course.id, { mockId: mock.id, mode: "LIVE" });
  await startLive(teacher, exam.id);
  const attemptId = await startClassExam(ada, exam.id);
  const trail = { vw: 1280, vh: 800, q: 2, over: "choice-B", points: [{ x: 0.5, y: 0.4, t: 0 }, { x: 7, y: -1, t: 80 }] };

  // Nobody is watching: the trail is dropped and the student's screen is not marked as watched.
  assert.deepEqual(await reportPointer(ada, attemptId, trail), { watched: false });
  assert.equal((await db.apAttempt.findUniqueOrThrow({ where: { id: attemptId } })).pointer, null);
  assert.equal((await examHeartbeat(ada, attemptId, 1)).classExam?.watched, false);

  // The teacher opens the student: the screen learns it is watched and starts streaming.
  let view = await watchStudent(teacher, exam.id, ada.id);
  assert.equal(view.status, "writing");
  assert.equal(view.pointer, null);
  assert.equal((await examHeartbeat(ada, attemptId, 1)).classExam?.watched, true);
  const q2 = await db.apMockQuestion.findFirstOrThrow({ where: { mockId: mock.id, order: 2 } });
  await db.apAttemptAnswer.create({ data: { attemptId, questionId: q2.id, response: "B" } });
  assert.deepEqual(await reportPointer(ada, attemptId, trail), { watched: true });

  view = await watchStudent(teacher, exam.id, ada.id);
  assert.equal(view.pointer?.over, "choice-B");
  assert.deepEqual(view.pointer?.points[1], { x: 1, y: 0, t: 80 }, "points are clamped to the window");
  assert.deepEqual({ n: view.question?.number, prompt: view.question?.prompt, answer: view.question?.answer }, { n: 2, prompt: "Q2", answer: "B" });

  // Leaving the window is counted apart from tab switches and shows on the monitor.
  await reportViolation(ada, attemptId, "focus");
  view = await watchStudent(teacher, exam.id, ada.id);
  assert.equal(view.warnings?.focus, 1);
  assert.equal(view.events[0].kind, "other-window");
  assert.equal((await monitor(teacher, exam.id)).students.find((s) => s.id === ada.id)!.focusLosses, 1);

  // A private warning appears on that student's screen only.
  await assert.rejects(alertStudent(teacher, exam.id, ada.id, "   "), /Write the warning/);
  await alertStudent(teacher, exam.id, ada.id, "Eyes on your own screen, please.");
  assert.equal((await examHeartbeat(ada, attemptId, 2)).classExam?.alert, "Eyes on your own screen, please.");
  const stranger = await account("TEACHER");
  await assert.rejects(watchStudent(stranger, exam.id, ada.id), /not found/);
  await assert.rejects(alertStudent(stranger, exam.id, ada.id, "hi"), /not found/);
});
