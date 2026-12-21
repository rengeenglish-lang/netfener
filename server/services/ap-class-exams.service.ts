import "server-only";
import { db } from "@/server/db";
import { isApAdmin } from "@/lib/roles";
import { AP_HOME, parseSections } from "@/lib/ap";
import { needsEmailVerification } from "@/lib/ap-roster";
import { notify } from "@/server/services/notifications.service";
import { createAttempt, extendAttempt, settleAttempts } from "@/server/services/ap.service";

/**
 * Class exams: a teacher gives one of their mocks to a class (an AP course), either
 *  - LIVE: everyone takes it together in class (often on a video call). Students wait in a lobby,
 *    the teacher starts it, watches each student live, can add time, send a message to every
 *    screen, and ends it for everyone; or
 *  - SELF_PACED: students take it whenever they like between opensAt and dueAt; at the deadline
 *    whatever is done is submitted.
 * Both use the normal exam screen with all its safety tools (full screen, blocked copy/paste and
 * print, watermark, tab-leave and full-screen-exit counts reported to the teacher).
 */

type Staff = { id: string; role: string; name?: string | null };
type Viewer = { id: string; role: string; email?: string | null; mustVerifyEmail?: boolean | null; emailVerifiedAt?: Date | null };

export class ClassExamError extends Error {}
function need(ok: unknown, message: string): asserts ok {
  if (!ok) throw new ClassExamError(message);
}

/** A student counts as online when the exam screen checked in within this long. */
export const ONLINE_MS = 25_000;
const MESSAGE_MAX = 300;
const EXTRA_MAX = 120;

const canManageAll = (u: Staff) => isApAdmin(u.role);

async function ownCourse(user: Staff, courseId: string) {
  need(user.role === "TEACHER" || canManageAll(user), "Only teachers can give class exams.");
  const course = await db.apCourse.findUnique({ where: { id: courseId }, include: { teacher: { select: { name: true } } } });
  need(course && (canManageAll(user) || course.teacherId === user.id), "Course not found.");
  return course;
}

async function ownAssignment(user: Staff, assignmentId: string) {
  const a = await db.apAssignment.findUnique({ where: { id: assignmentId }, include: { course: true, mock: { select: { id: true, title: true, sections: true } } } });
  need(a && (canManageAll(user) || (user.role === "TEACHER" && a.course.teacherId === user.id)), "Class exam not found.");
  return a;
}

/** Mocks a teacher can give to this class: their own published mocks for the course subject. */
export async function assignableMocks(user: Staff, courseId: string) {
  const course = await ownCourse(user, courseId);
  return db.apMock.findMany({
    where: { subjectId: course.subjectId, status: "PUBLISHED", ownerTeacherId: course.teacherId },
    select: { id: true, title: true, classOnly: true, _count: { select: { questions: true } } },
    orderBy: { createdAt: "desc" },
  });
}

export type AssignInput = { mockId: string; mode: "LIVE" | "SELF_PACED"; opensAt?: Date | null; dueAt?: Date | null; meetingUrl?: string | null; classOnly?: boolean };

/** Gives a mock to a class; every student in it is told. */
export async function createAssignment(user: Staff, courseId: string, input: AssignInput) {
  const course = await ownCourse(user, courseId);
  const mock = await db.apMock.findFirst({ where: { id: input.mockId, subjectId: course.subjectId, ownerTeacherId: course.teacherId, status: "PUBLISHED" }, select: { id: true, title: true, _count: { select: { questions: true } } } });
  need(mock, "Choose one of your published mocks for this course's subject.");
  need(mock._count.questions > 0, "This mock has no questions yet.");
  need(input.mode === "LIVE" || input.mode === "SELF_PACED", "Choose how the exam is taken.");
  const now = new Date();
  let opensAt = input.opensAt && !Number.isNaN(input.opensAt.getTime()) ? input.opensAt : null;
  const dueAt = input.dueAt && !Number.isNaN(input.dueAt.getTime()) ? input.dueAt : null;
  if (input.mode === "SELF_PACED") {
    need(dueAt, "Set the submission deadline.");
    opensAt ??= now;
    need(dueAt > opensAt && dueAt > now, "The deadline must be after the opening time and in the future.");
  }
  const meetingUrl = cleanMeetingUrl(input.meetingUrl);
  const assignment = await db.apAssignment.create({
    data: { courseId, mockId: mock.id, mode: input.mode, opensAt, dueAt: input.mode === "SELF_PACED" ? dueAt : null, meetingUrl: input.mode === "LIVE" ? meetingUrl : null, createdById: user.id },
  });
  if (input.classOnly) await db.apMock.update({ where: { id: mock.id }, data: { classOnly: true } });
  const students = await db.apCourseStudent.findMany({ where: { courseId }, select: { studentId: true } });
  const when = input.mode === "LIVE" ? "Canlı sınav: öğretmenin başlattığında birlikte gireceksiniz." : `Son teslim: ${dueAt!.toISOString().slice(0, 16).replace("T", " ")} (UTC).`;
  await Promise.all(
    students.map((s) =>
      notify(s.studentId, { title: `Yeni sınıf sınavı: ${mock.title}`, body: `${course.name}. ${when}`, href: `${AP_HOME}/sinif/${assignment.id}`, category: "SYSTEM", key: `ap-assign:${assignment.id}:${s.studentId}` }).catch(() => undefined),
    ),
  );
  return assignment;
}

/** Removes a class exam. Attempts already taken stay (as ordinary results). */
export async function deleteAssignment(user: Staff, assignmentId: string) {
  await ownAssignment(user, assignmentId);
  await db.apAssignment.delete({ where: { id: assignmentId } });
}

/** A course's class exams, newest first, with how many have started and submitted. */
export async function assignmentsForCourse(user: Staff, courseId: string) {
  await ownCourse(user, courseId);
  const rows = await db.apAssignment.findMany({
    where: { courseId },
    orderBy: { createdAt: "desc" },
    include: { mock: { select: { title: true } }, attempts: { select: { status: true } } },
  });
  return rows.map((a) => ({
    id: a.id,
    title: a.mock.title,
    mode: a.mode,
    opensAt: a.opensAt,
    dueAt: a.dueAt,
    liveStartedAt: a.liveStartedAt,
    liveEndedAt: a.liveEndedAt,
    state: assignmentState(a),
    started: a.attempts.length,
    submitted: a.attempts.filter((t) => t.status !== "IN_PROGRESS").length,
  }));
}

export type AssignmentState = "scheduled" | "waiting" | "open" | "closed";

/** scheduled: self-paced, not open yet; waiting: live, lobby open; open: can be taken; closed: over. */
export function assignmentState(a: { mode: "LIVE" | "SELF_PACED"; opensAt: Date | null; dueAt: Date | null; liveStartedAt: Date | null; liveEndedAt: Date | null }, now = new Date()): AssignmentState {
  if (a.mode === "LIVE") return a.liveEndedAt ? "closed" : a.liveStartedAt ? "open" : "waiting";
  if (a.dueAt && now >= a.dueAt) return "closed";
  if (a.opensAt && now < a.opensAt) return "scheduled";
  return "open";
}

/** The class exams of every course the student is in, with where they stand on each. */
export async function classExamsForStudent(user: Viewer) {
  if (user.role !== "STUDENT") return [];
  const rows = await db.apAssignment.findMany({
    where: { course: { students: { some: { studentId: user.id } } } },
    orderBy: { createdAt: "desc" },
    include: { course: { select: { name: true, teacher: { select: { name: true } } } }, mock: { select: { title: true } }, attempts: { where: { userId: user.id }, select: { id: true, status: true } } },
  });
  await settleAttempts(rows.flatMap((r) => r.attempts.filter((t) => t.status === "IN_PROGRESS").map((t) => t.id)));
  const fresh = await db.apAttempt.findMany({ where: { id: { in: rows.flatMap((r) => r.attempts.map((t) => t.id)) } }, select: { id: true, status: true, assignmentId: true } });
  return rows.map((a) => {
    const attempt = fresh.find((t) => t.assignmentId === a.id) ?? null;
    return { id: a.id, title: a.mock.title, courseName: a.course.name, teacherName: a.course.teacher.name, mode: a.mode, opensAt: a.opensAt, dueAt: a.dueAt, state: assignmentState(a), attempt };
  });
}

/** The lobby: what the student sees before (and between) a class exam. */
export async function lobbyFor(user: Viewer, assignmentId: string) {
  need(user.role === "STUDENT", "Class exams are for students.");
  const a = await db.apAssignment.findFirst({
    where: { id: assignmentId, course: { students: { some: { studentId: user.id } } } },
    include: { course: { select: { name: true, meetingUrl: true, teacher: { select: { name: true } } } }, mock: { select: { title: true, sections: true, calculator: true } } },
  });
  need(a, "Class exam not found.");
  const own = await db.apAttempt.findFirst({ where: { assignmentId, userId: user.id }, select: { id: true, status: true } });
  if (own?.status === "IN_PROGRESS") await settleAttempts([own.id]);
  const attempt = own ? await db.apAttempt.findUnique({ where: { id: own.id }, select: { id: true, status: true } }) : null;
  const sections = parseSections(a.mock.sections);
  return {
    id: a.id,
    title: a.mock.title,
    courseName: a.course.name,
    teacherName: a.course.teacher.name,
    mode: a.mode,
    state: assignmentState(a),
    opensAt: a.opensAt,
    dueAt: a.dueAt,
    // Only whether there is a call: the link itself never reaches the student's page.
    hasMeeting: a.mode === "LIVE" && Boolean(a.meetingUrl || a.course.meetingUrl),
    sections,
    calculator: a.mock.calculator,
    attempt,
  };
}

/** Starts (or resumes) the student's attempt on a class exam that is open now. */
export async function startClassExam(user: Viewer, assignmentId: string) {
  need(!needsEmailVerification({ role: user.role, mustVerifyEmail: user.mustVerifyEmail ?? null, emailVerifiedAt: user.emailVerifiedAt ?? null }), "Verify your email address first: open the link we sent you, then try again.");
  const lobby = await lobbyFor(user, assignmentId);
  if (lobby.attempt?.status === "IN_PROGRESS") return lobby.attempt.id;
  need(!lobby.attempt, "You have already submitted this exam.");
  need(lobby.state === "open", lobby.state === "waiting" ? "Your teacher has not started the exam yet." : lobby.state === "scheduled" ? "This exam is not open yet." : "This exam is closed.");
  const running = await db.apAttempt.findFirst({ where: { userId: user.id, status: "IN_PROGRESS" }, select: { id: true } });
  if (running) await settleAttempts([running.id]);
  need(!(await db.apAttempt.findFirst({ where: { userId: user.id, status: "IN_PROGRESS" }, select: { id: true } })), "Finish the mock you have in progress first.");
  const a = await db.apAssignment.findUniqueOrThrow({ where: { id: assignmentId }, select: { mockId: true, dueAt: true, mode: true } });
  return createAttempt(user.id, a.mockId, lobby.sections, { assignmentId, stopAt: a.mode === "SELF_PACED" ? a.dueAt : null });
}

/** "https://…" only; empty clears it. */
function cleanMeetingUrl(raw?: string | null) {
  const url = raw?.trim() || null;
  if (url) need(/^https:\/\/[^\s<>"]+$/i.test(url) && url.length <= 500, "The video call link must start with https://");
  return url;
}

/** The class's video call link (Zoom, Jitsi Meet, …), used by its live exams unless one sets its own. */
export async function setCourseMeetingUrl(user: Staff, courseId: string, raw: string) {
  await ownCourse(user, courseId);
  await db.apCourse.update({ where: { id: courseId }, data: { meetingUrl: cleanMeetingUrl(raw) } });
}

/**
 * Where "Join exam room" goes: the exam's own call link, else the class's. Only for a student in
 * the class (and its teacher), only for a live exam that has not ended.
 */
export async function examRoomUrl(user: Viewer, assignmentId: string) {
  const a = await db.apAssignment.findUnique({ where: { id: assignmentId }, include: { course: { select: { meetingUrl: true, teacherId: true, students: { where: { studentId: user.id }, select: { studentId: true } } } } } });
  if (!a || a.mode !== "LIVE" || a.liveEndedAt) return null;
  const allowed = a.course.students.length > 0 || a.course.teacherId === user.id || isApAdmin(user.role);
  return allowed ? a.meetingUrl || a.course.meetingUrl || null : null;
}

// ------------------------------------------------------------------ the teacher's live controls

/** Opens the live exam: students in the lobby can start now. */
export async function startLive(user: Staff, assignmentId: string) {
  const a = await ownAssignment(user, assignmentId);
  need(a.mode === "LIVE", "Only a live exam is started by the teacher.");
  need(!a.liveEndedAt, "This exam has ended.");
  if (!a.liveStartedAt) await db.apAssignment.update({ where: { id: assignmentId }, data: { liveStartedAt: new Date() } });
}

/** Ends the live exam for everyone: running attempts are submitted with what is done. */
export async function endLive(user: Staff, assignmentId: string) {
  const a = await ownAssignment(user, assignmentId);
  need(a.mode === "LIVE", "Only a live exam is ended by the teacher.");
  const now = new Date();
  await db.apAssignment.update({ where: { id: assignmentId }, data: { liveEndedAt: a.liveEndedAt ?? now, liveStartedAt: a.liveStartedAt ?? now } });
  const running = await db.apAttempt.findMany({ where: { assignmentId, status: "IN_PROGRESS" }, select: { id: true } });
  await db.apAttempt.updateMany({ where: { assignmentId, status: "IN_PROGRESS" }, data: { stopAt: new Date(now.getTime() - 60_000) } });
  await settleAttempts(running.map((r) => r.id));
}

/** Adds minutes to every running attempt, or to one student's. */
export async function addTime(user: Staff, assignmentId: string, minutes: number, studentId?: string) {
  await ownAssignment(user, assignmentId);
  need(Number.isInteger(minutes) && minutes > 0 && minutes <= EXTRA_MAX, `Add between 1 and ${EXTRA_MAX} minutes.`);
  const running = await db.apAttempt.findMany({ where: { assignmentId, status: "IN_PROGRESS", ...(studentId ? { userId: studentId } : {}) }, select: { id: true } });
  let n = 0;
  for (const r of running) if (await extendAttempt(r.id, minutes)) n++;
  return n;
}

/** A message shown on every student's exam screen (empty clears it). */
export async function announce(user: Staff, assignmentId: string, text: string) {
  await ownAssignment(user, assignmentId);
  const clean = text.trim().slice(0, MESSAGE_MAX);
  await db.apAssignment.update({ where: { id: assignmentId }, data: { announcement: clean || null, announcedAt: clean ? new Date() : null } });
}

/** Ends one student's attempt now (e.g. a rule was broken), keeping what they did. */
export async function stopStudent(user: Staff, assignmentId: string, studentId: string) {
  await ownAssignment(user, assignmentId);
  const a = await db.apAttempt.findFirst({ where: { assignmentId, userId: studentId, status: "IN_PROGRESS" }, select: { id: true } });
  need(a, "This student has no exam running.");
  await db.apAttempt.update({ where: { id: a.id }, data: { stopAt: new Date(Date.now() - 60_000) } });
  await settleAttempts([a.id]);
}

/**
 * The monitor: every student in the class with where they are in the exam, how much they have
 * answered, whether their screen is online, and the safety warnings it reported.
 */
export async function monitor(user: Staff, assignmentId: string) {
  const a = await ownAssignment(user, assignmentId);
  const running = await db.apAttempt.findMany({ where: { assignmentId, status: "IN_PROGRESS" }, select: { id: true } });
  await settleAttempts(running.map((r) => r.id));
  const [seats, attempts, questionCount] = await Promise.all([
    db.apCourseStudent.findMany({ where: { courseId: a.courseId }, orderBy: { student: { name: "asc" } }, select: { student: { select: { id: true, name: true, email: true } } } }),
    db.apAttempt.findMany({
      where: { assignmentId },
      select: { id: true, userId: true, status: true, sectionIndex: true, sectionEndsAt: true, breakEndsAt: true, stopAt: true, lastSeenAt: true, currentQuestion: true, tabSwitches: true, fullscreenExits: true, blockedActions: true, focusLosses: true, startedAt: true, submittedAt: true, _count: { select: { answers: { where: { response: { not: null } } } } } },
    }),
    db.apMockQuestion.count({ where: { mockId: a.mockId } }),
  ]);
  const now = Date.now();
  const sections = parseSections(a.mock.sections);
  const students = seats.map(({ student }) => {
    const t = attempts.find((x) => x.userId === student.id);
    const ends = t?.sectionEndsAt && t.stopAt && t.stopAt < t.sectionEndsAt ? t.stopAt : t?.sectionEndsAt ?? null;
    return {
      id: student.id,
      name: student.name,
      email: student.email,
      status: !t ? "not-started" : t.status === "IN_PROGRESS" ? (t.sectionEndsAt ? "writing" : "break") : "submitted",
      online: Boolean(t?.status === "IN_PROGRESS" && t.lastSeenAt && now - t.lastSeenAt.getTime() < ONLINE_MS),
      lastSeenAt: t?.lastSeenAt ?? null,
      section: t && t.status === "IN_PROGRESS" ? Math.min(t.sectionIndex, sections.length - 1) + 1 : null,
      currentQuestion: t?.status === "IN_PROGRESS" ? t.currentQuestion : null,
      answered: t?._count.answers ?? 0,
      secondsLeft: ends ? Math.max(0, Math.round((ends.getTime() - now) / 1000)) : null,
      tabSwitches: t?.tabSwitches ?? 0,
      fullscreenExits: t?.fullscreenExits ?? 0,
      blockedActions: t?.blockedActions ?? 0,
      focusLosses: t?.focusLosses ?? 0,
      attemptId: t?.id ?? null,
      submittedAt: t?.submittedAt ?? null,
    } as const;
  });
  return {
    id: a.id,
    title: a.mock.title,
    courseId: a.courseId,
    courseName: a.course.name,
    mode: a.mode,
    state: assignmentState(a),
    opensAt: a.opensAt,
    dueAt: a.dueAt,
    meetingUrl: a.meetingUrl,
    announcement: a.announcement,
    sections: sections.length,
    questions: questionCount,
    students,
  };
}

export type MonitorView = Awaited<ReturnType<typeof monitor>>;

// ------------------------------------------------------------------ watching one student

/** How long one "watch" call keeps a student's pointer streaming (the panel renews it every second). */
const WATCH_MS = 8_000;
const ALERT_MAX = 300;

type PointerTrail = { vw: number; vh: number; q: number | null; over: string | null; points: { x: number; y: number; t: number }[]; at: number };

/**
 * The teacher's close-up of one student: keeps their pointer streaming for a few seconds and
 * returns the latest trail, the question on their screen, their answer to it, and their warnings.
 */
export async function watchStudent(user: Staff, assignmentId: string, studentId: string) {
  const a = await ownAssignment(user, assignmentId);
  const attempt = await db.apAttempt.findFirst({ where: { assignmentId, userId: studentId }, orderBy: { startedAt: "desc" } });
  const student = await db.user.findUnique({ where: { id: studentId }, select: { id: true, name: true } });
  need(student, "Student not found.");
  if (!attempt) return { student, status: "not-started" as const, pointer: null, question: null, events: [] };
  if (attempt.status === "IN_PROGRESS") await settleAttempts([attempt.id]);
  const fresh = await db.apAttempt.findUniqueOrThrow({ where: { id: attempt.id } });
  if (fresh.status === "IN_PROGRESS") await db.apAttempt.update({ where: { id: attempt.id }, data: { watchUntil: new Date(Date.now() + WATCH_MS) } });
  const pointer = (fresh.pointer as PointerTrail | null) ?? null;
  // The question on their screen (n-th question of the open section) and what they answered.
  const n = pointer?.q ?? fresh.currentQuestion;
  const inSection = await db.apMockQuestion.findMany({ where: { mockId: a.mockId, section: fresh.sectionIndex }, orderBy: { order: "asc" }, select: { id: true, prompt: true, type: true, choices: true } });
  const q = n ? inSection[n - 1] : undefined;
  const answer = q ? await db.apAttemptAnswer.findUnique({ where: { attemptId_questionId: { attemptId: fresh.id, questionId: q.id } }, select: { response: true, flagged: true } }) : null;
  const events = await db.apAttemptEvent.findMany({ where: { attemptId: fresh.id, kind: { in: ["tab", "fullscreen-exit", "blocked", "other-window", "teacher-alert"] } }, orderBy: { at: "desc" }, take: 12, select: { kind: true, at: true } });
  return {
    student,
    status: fresh.status === "IN_PROGRESS" ? ("writing" as const) : ("submitted" as const),
    pointer: pointer && Date.now() - pointer.at < 15_000 ? pointer : null,
    question: q ? { number: n!, prompt: q.prompt, type: q.type, choices: Array.isArray(q.choices) ? (q.choices as string[]) : [], answer: answer?.response ?? null, flagged: answer?.flagged ?? false } : null,
    events: events.map((e) => ({ kind: e.kind, at: e.at.toISOString() })),
    warnings: { tab: fresh.tabSwitches, fullscreen: fresh.fullscreenExits, blocked: fresh.blockedActions, focus: fresh.focusLosses },
  };
}

export type WatchView = Awaited<ReturnType<typeof watchStudent>>;

/** A private warning shown on one student's exam screen. */
export async function alertStudent(user: Staff, assignmentId: string, studentId: string, text: string) {
  await ownAssignment(user, assignmentId);
  const clean = text.trim().slice(0, ALERT_MAX);
  need(clean, "Write the warning first.");
  const attempt = await db.apAttempt.findFirst({ where: { assignmentId, userId: studentId, status: "IN_PROGRESS" }, select: { id: true } });
  need(attempt, "This student has no exam running.");
  await db.apAttempt.update({ where: { id: attempt.id }, data: { studentAlert: clean, studentAlertAt: new Date() } });
  await db.apAttemptEvent.create({ data: { attemptId: attempt.id, kind: "teacher-alert", detail: { text: clean } } });
}
