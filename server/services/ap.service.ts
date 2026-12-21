import "server-only";
import { isApAdmin } from "@/lib/roles";
import { db } from "@/server/db";
import { Prisma } from "@/lib/generated/prisma/client";
import type { ApMockStatus } from "@/lib/generated/prisma/enums";
import { getActivePlan, getFamilyPlan } from "@/server/services/plans.service";
import { hasChosenPlan } from "@/server/services/plan-choice.service";
import { notify } from "@/server/services/notifications.service";
import { sendOnce } from "@/server/email/transactional";
import { renderApMarkedEmail, renderApNewMockEmail } from "@/lib/email/templates";
import { after } from "next/server";
import { getSiteUrl } from "@/server/env";
import { needsEmailVerification } from "@/lib/ap-roster";
import {
  AP_GRACE_MS,
  AP_HOME,
  choiceLetters,
  clipToWords,
  parseChoices, parseChoiceImageIds,
  parseSections,
  questionsFromCsv,
  scoreChoice,
  sectionsFromCsv,
  totalMinutes,
  type ApSection,
} from "@/lib/ap";

/**
 * AP practice mocks. Every function takes the signed-in user and checks the role and ownership
 * itself, so a page or action can never show more than this file allows:
 *  - students take published mocks for the AP subjects they added (no Netfener plan needed);
 *  - teachers see and mark attempts only on mocks they wrote, and only free-flagged materials or their own;
 *  - admins approve mocks, manage materials and set which ones are free.
 * Answer keys and rubrics never leave this file except to the mock's owner (or an admin).
 */

export type ApViewer = { id: string; role: string; familyOwnerId?: string | null; planChosenAt?: Date | null; mustVerifyEmail?: boolean | null; emailVerifiedAt?: Date | null };

export class ApError extends Error {}

/** Admin powers in AP: Level 3 (AP_ADMIN), Level 2 and the owner. */
const isAdmin = (u: ApViewer) => isApAdmin(u.role);
const isTeacher = (u: ApViewer) => u.role === "TEACHER";
const isStudent = (u: ApViewer) => u.role === "STUDENT";

function need(ok: unknown, message = "You do not have permission to do this."): asserts ok {
  if (!ok) throw new ApError(message);
}

// ---------------------------------------------------------------------------------------------
// Where the student stands
// ---------------------------------------------------------------------------------------------

/**
 * apOnly: the student added AP subjects but has not chosen a Netfener plan, so they see AP mocks
 * and nothing else. paid: a paid plan (own or the family's Gold) is active right now; read on every
 * request, so a downgrade locks paid materials at once while results stay.
 */
export async function apStanding(user: ApViewer) {
  const [subjects, planned, plan, family] = await Promise.all([
    db.userApExam.count({ where: { userId: user.id } }),
    hasChosenPlan(user),
    getActivePlan(user.id),
    getFamilyPlan(user.id),
  ]);
  return { hasAp: subjects > 0, apOnly: isStudent(user) && subjects > 0 && !planned, planned, paid: Boolean(plan || family) };
}

export async function listSubjects() {
  return db.apSubject.findMany({ where: { isActive: true }, orderBy: { sortOrder: "asc" } });
}

export async function myApSubjectIds(userId: string) {
  return (await db.userApExam.findMany({ where: { userId }, select: { subjectId: true } })).map((r) => r.subjectId);
}

/**
 * Students and teachers (and admins) add AP exams. Students need no Netfener plan for the AP
 * track; for teachers the added exams set up their AP area and reports.
 */
export async function addApExam(user: ApViewer, subjectId: string) {
  need(isStudent(user) || isTeacher(user) || isAdmin(user), "AP exams can be added by students and teachers.");
  const subject = await db.apSubject.findFirst({ where: { id: subjectId, isActive: true } });
  need(subject, "Subject not found.");
  await db.userApExam.upsert({ where: { userId_subjectId: { userId: user.id, subjectId } }, create: { userId: user.id, subjectId }, update: {} });
  return subject;
}

/** Removing a subject hides its mocks; finished attempts and results are kept. */
export async function removeApExam(user: ApViewer, subjectId: string) {
  await db.userApExam.deleteMany({ where: { userId: user.id, subjectId } });
}

// ---------------------------------------------------------------------------------------------
// Students: mocks, attempts, the exam screen
// ---------------------------------------------------------------------------------------------

const publicMockSelect = {
  id: true,
  title: true,
  description: true,
  timeLimitMinutes: true,
  sections: true,
  calculator: true,
  scratchNotes: true,
  subject: { select: { id: true, name: true } },
  _count: { select: { questions: true } },
} satisfies Prisma.ApMockSelect;

/** Published mocks for the subjects the student added. */
export async function listMocksForStudent(user: ApViewer) {
  if (!isStudent(user)) return [];
  const subjectIds = await myApSubjectIds(user.id);
  if (!subjectIds.length) return [];
  return db.apMock.findMany({ where: { status: "PUBLISHED", classOnly: false, subjectId: { in: subjectIds } }, select: publicMockSelect, orderBy: [{ subject: { sortOrder: "asc" } }, { publishedAt: "desc" }] });
}

/** A published mock in one of the student's subjects (pre-exam screen); null otherwise. */
export async function mockForStudent(user: ApViewer, mockId: string) {
  if (!isStudent(user)) return null;
  const mock = await db.apMock.findFirst({ where: { id: mockId, status: "PUBLISHED", classOnly: false, subject: { students: { some: { userId: user.id } } } }, select: publicMockSelect });
  return mock ? { ...mock, sections: parseSections(mock.sections) } : null;
}

type AttemptRow = Prisma.ApAttemptGetPayload<{ include: { mock: { select: { sections: true; ownerTeacherId: true; title: true; breakMinutes: true } } } }>;

/** Moves an attempt on when its section time ran out: to the break screen, or submitted after the last one. */
/**
 * Moves an attempt on when time ran out while nobody was looking: a section closes (to the break,
 * or submitted after the last one) and a timed break ends (the next section starts from that
 * moment). Repeats until the attempt is current, so a student who comes back much later finds it
 * where the clock says it should be.
 */
async function settleOverdue<T extends AttemptRow>(attempt: T): Promise<T> {
  let current = attempt;
  for (let step = 0; step < 50 && current.status === "IN_PROGRESS"; step++) {
    const now = Date.now();
    const sections = parseSections(current.mock.sections);
    // A class exam's deadline, or the teacher ending a live exam, submits whatever is done.
    if (current.stopAt && now > current.stopAt.getTime() + AP_GRACE_MS) {
      await submitInternal(current.id, "time");
    } else if (current.sectionEndsAt) {
      if (now <= current.sectionEndsAt.getTime() + AP_GRACE_MS) break;
      if (current.sectionIndex >= sections.length - 1) await submitInternal(current.id, "time");
      else await closeSection(current, current.sectionEndsAt, "time");
    } else if (current.breakEndsAt && now > current.breakEndsAt.getTime()) {
      await openSection(current, current.breakEndsAt, "break over");
    } else break;
    current = (await db.apAttempt.findUniqueOrThrow({ where: { id: current.id }, include: { mock: { select: { sections: true, ownerTeacherId: true, title: true, breakMinutes: true } } } })) as T;
  }
  return current;
}

/** Locks the open section and starts the break (timed when the mock sets a break length). */
async function closeSection(attempt: AttemptRow, at: Date, reason: string) {
  const breakEndsAt = attempt.mock.breakMinutes > 0 ? new Date(at.getTime() + attempt.mock.breakMinutes * 60_000) : null;
  const changed = await db.apAttempt.updateMany({ where: { id: attempt.id, status: "IN_PROGRESS", sectionIndex: attempt.sectionIndex, sectionEndsAt: { not: null } }, data: { sectionIndex: attempt.sectionIndex + 1, sectionEndsAt: null, breakEndsAt } });
  if (changed.count) await logEvent(attempt.id, "section", { closed: attempt.sectionIndex, reason });
}

/** Starts the next section's clock from `from` (now, or the moment a timed break ended). */
async function openSection(attempt: AttemptRow, from: Date, reason: string) {
  const section = parseSections(attempt.mock.sections)[attempt.sectionIndex];
  need(section, "Section not found.");
  const minutes = await sectionMinutes(attempt.userId, section.minutes);
  const changed = await db.apAttempt.updateMany({ where: { id: attempt.id, status: "IN_PROGRESS", sectionEndsAt: null, sectionIndex: attempt.sectionIndex }, data: { sectionEndsAt: new Date(from.getTime() + minutes * 60_000), breakEndsAt: null } });
  if (changed.count) await logEvent(attempt.id, "section", { opened: attempt.sectionIndex, reason });
}

/** A section's minutes for this student: approved extra time (50% or 100%) is added. */
async function sectionMinutes(userId: string, minutes: number) {
  const extra = (await db.apAccommodation.findUnique({ where: { userId }, select: { extraTimePercent: true } }))?.extraTimePercent ?? 0;
  return Math.round(minutes * (1 + extra / 100));
}

async function logEvent(attemptId: string, kind: string, detail?: Prisma.InputJsonValue) {
  await db.apAttemptEvent.create({ data: { attemptId, kind, detail } });
}

async function ownAttempt(user: ApViewer, attemptId: string) {
  const attempt = await db.apAttempt.findFirst({ where: { id: attemptId, userId: user.id }, include: { mock: { select: { sections: true, ownerTeacherId: true, title: true, breakMinutes: true } } } });
  need(attempt, "Mock not found.");
  return settleOverdue(attempt);
}

/**
 * Starts the mock, or returns the attempt already running on it (a refresh resumes). A student has
 * at most one attempt running at a time.
 */
export async function startAttempt(user: ApViewer, mockId: string) {
  need(!needsEmailVerification(user), "Verify your email address first: open the link we sent you, then try again.");
  const mock = await mockForStudent(user, mockId);
  need(mock, "You do not have access to this mock.");
  need(mock.sections.length && mock._count.questions, "This mock is not ready yet.");
  const running = await db.apAttempt.findMany({ where: { userId: user.id, status: "IN_PROGRESS" }, include: { mock: { select: { sections: true, ownerTeacherId: true, title: true, breakMinutes: true } } } });
  for (const r of running) {
    const settled = await settleOverdue(r);
    if (settled.status !== "IN_PROGRESS") continue;
    if (settled.mockId === mockId) return settled.id;
    throw new ApError(`Finish the mock you have in progress first: ${settled.mock.title}.`);
  }
  return createAttempt(user.id, mockId, mock.sections);
}

/** A new attempt with the first section's clock running (the student's extra time included). */
export async function createAttempt(userId: string, mockId: string, sections: ApSection[], classExam?: { assignmentId: string; stopAt: Date | null }) {
  const now = Date.now();
  const [first, total] = await Promise.all([sectionMinutes(userId, sections[0].minutes), sectionMinutes(userId, totalMinutes(sections))]);
  try {
    const attempt = await db.apAttempt.create({
      data: {
        mockId,
        userId,
        sectionIndex: 0,
        sectionEndsAt: new Date(now + first * 60_000),
        deadlineAt: new Date(now + total * 60_000),
        assignmentId: classExam?.assignmentId ?? null,
        stopAt: classExam?.stopAt ?? null,
        lastSeenAt: new Date(now),
      },
    });
    await logEvent(attempt.id, "start", classExam ? { assignmentId: classExam.assignmentId } : undefined);
    return attempt.id;
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) throw new ApError("The mock could not be started. Please try again.");
    throw error;
  }
}

/** Brings attempts up to date with their clocks (sections closing, deadlines passing). */
export async function settleAttempts(ids: string[]) {
  if (!ids.length) return;
  const rows = await db.apAttempt.findMany({ where: { id: { in: ids }, status: "IN_PROGRESS" }, include: { mock: { select: { sections: true, ownerTeacherId: true, title: true, breakMinutes: true } } } });
  await Promise.all(rows.map((r) => settleOverdue(r)));
}

/** A running attempt's clocks moved by some minutes (teacher adds time in a live exam). */
export async function extendAttempt(attemptId: string, minutes: number) {
  const a = await db.apAttempt.findUnique({ where: { id: attemptId } });
  if (!a || a.status !== "IN_PROGRESS") return false;
  const add = (d: Date | null) => (d ? new Date(d.getTime() + minutes * 60_000) : d);
  await db.apAttempt.update({ where: { id: attemptId }, data: { sectionEndsAt: add(a.sectionEndsAt), breakEndsAt: add(a.breakEndsAt), deadlineAt: add(a.deadlineAt) ?? a.deadlineAt } });
  await logEvent(attemptId, "extra-time", { minutes });
  return true;
}

export type RunnerState = {
  attemptId: string;
  /** Shown in the bottom bar, as on test day. */
  studentName: string;
  mockTitle: string;
  subjectName: string;
  status: "IN_PROGRESS" | "SUBMITTED" | "MARKED";
  sections: ApSection[];
  sectionIndex: number;
  /** Null on the break screen between sections. */
  sectionEndsAt: string | null;
  /** On a timed break: when the next section starts by itself. */
  breakEndsAt: string | null;
  serverNow: string;
  calculator: boolean;
  scratchNotes: boolean;
  /** Accommodation: the read-aloud button is shown. */
  textToSpeech: boolean;
  /** Accommodation: extra time on every section (0, 50 or 100 percent). */
  extraTimePercent: number;
  /** The formula sheet / reference table, if the mock has one. */
  reference: { text: string | null; image: ApImageRef | null } | null;
  /** Only the open section's questions; closed and later sections are never sent. No answer keys. */
  questions: { id: string; type: "MCQ" | "FRQ"; prompt: string; choices: string[]; marks: number; wordLimit: number | null; stimulus: string | null; stimulusImage: ApImageRef | null; image: ApImageRef | null; choiceImages?: (ApImageRef | null)[] }[];
  answers: Record<string, { response: string | null; flagged: boolean }>;
  /** A class exam: its hard stop and the teacher's latest message (live exams). */
  classExam?: ClassExamInfo | null;
};

export type ClassExamInfo = {
  mode: "LIVE" | "SELF_PACED";
  stopAt: string | null;
  announcement: string | null;
  announcedAt: string | null;
  /** The teacher is watching this student's pointer right now: the screen sends it while true. */
  watched?: boolean;
  /** A private warning from the teacher to this student. */
  alert?: string | null;
  alertAt?: string | null;
};

const capAt = (at: Date | null, stop: Date | null) => (at && stop && stop < at ? stop : at);

async function classExamInfo(assignmentId: string, stopAt: Date | null): Promise<ClassExamInfo | null> {
  const a = await db.apAssignment.findUnique({ where: { id: assignmentId }, select: { mode: true, announcement: true, announcedAt: true } });
  return a ? { mode: a.mode, stopAt: stopAt?.toISOString() ?? null, announcement: a.announcement, announcedAt: a.announcedAt?.toISOString() ?? null } : null;
}

/**
 * The exam screen's heartbeat (class exams): marks the student as online on the question they are
 * on, and brings back the hard stop and the teacher's latest message.
 */
export async function examHeartbeat(user: ApViewer, attemptId: string, currentQuestion: number | null) {
  const attempt = await ownAttempt(user, attemptId);
  if (attempt.status !== "IN_PROGRESS") return { status: attempt.status, classExam: null };
  const q = currentQuestion && Number.isInteger(currentQuestion) && currentQuestion > 0 && currentQuestion < 1000 ? currentQuestion : null;
  await db.apAttempt.update({ where: { id: attemptId }, data: { lastSeenAt: new Date(), ...(q ? { currentQuestion: q } : {}) } });
  const info = attempt.assignmentId ? await classExamInfo(attempt.assignmentId, attempt.stopAt) : null;
  return {
    status: attempt.status,
    classExam: info ? { ...info, watched: Boolean(attempt.watchUntil && attempt.watchUntil.getTime() > Date.now()), alert: attempt.studentAlert, alertAt: attempt.studentAlertAt?.toISOString() ?? null } : null,
  };
}

export type PointerInput = { vw: number; vh: number; q: number | null; over: string | null; points: { x: number; y: number; t: number }[] };

/** The pointer trail, kept only while the teacher is watching this student (otherwise ignored). */
export async function reportPointer(user: ApViewer, attemptId: string, input: PointerInput) {
  const attempt = await db.apAttempt.findFirst({ where: { id: attemptId, userId: user.id, status: "IN_PROGRESS" }, select: { watchUntil: true } });
  if (!attempt?.watchUntil || attempt.watchUntil.getTime() < Date.now()) return { watched: false };
  const clamp = (n: unknown) => Math.min(1, Math.max(0, Number(n) || 0));
  const points = (Array.isArray(input.points) ? input.points : []).slice(-40).map((p) => ({ x: clamp(p.x), y: clamp(p.y), t: Math.max(0, Math.round(Number(p.t) || 0)) }));
  const pointer = {
    vw: Math.round(Math.min(10000, Math.max(1, Number(input.vw) || 1))),
    vh: Math.round(Math.min(10000, Math.max(1, Number(input.vh) || 1))),
    q: input.q && Number.isInteger(input.q) ? input.q : null,
    over: typeof input.over === "string" ? input.over.slice(0, 40) : null,
    points,
    at: Date.now(),
  };
  await db.apAttempt.update({ where: { id: attemptId }, data: { pointer, lastSeenAt: new Date(), ...(pointer.q ? { currentQuestion: pointer.q } : {}) } });
  return { watched: true };
}

export type ViolationKind = "fullscreen" | "blocked" | "focus";

/**
 * Safety warnings from the exam screen: leaving full screen, a blocked copy/paste/print/devtools
 * key, or switching to another window or app while the exam stayed on screen.
 */
export async function reportViolation(user: ApViewer, attemptId: string, kind: ViolationKind) {
  const attempt = await ownAttempt(user, attemptId);
  if (attempt.status !== "IN_PROGRESS") return;
  const field = { fullscreen: "fullscreenExits", blocked: "blockedActions", focus: "focusLosses" } as const;
  await db.apAttempt.update({ where: { id: attemptId }, data: { [field[kind]]: { increment: 1 } } });
  await logEvent(attemptId, kind === "fullscreen" ? "fullscreen-exit" : kind === "focus" ? "other-window" : "blocked");
}

export async function runnerState(user: ApViewer, attemptId: string): Promise<RunnerState> {
  const attempt = await ownAttempt(user, attemptId);
  const mock = await db.apMock.findUniqueOrThrow({ where: { id: attempt.mockId }, select: { title: true, calculator: true, scratchNotes: true, reference: true, referenceImageId: true, subject: { select: { name: true } } } });
  const [accommodation, me] = await Promise.all([db.apAccommodation.findUnique({ where: { userId: user.id } }), db.user.findUnique({ where: { id: user.id }, select: { name: true } })]);
  // Section times shown on screen include the student's extra time.
  const sections = parseSections(attempt.mock.sections).map((s) => ({ ...s, minutes: Math.round(s.minutes * (1 + (accommodation?.extraTimePercent ?? 0) / 100)) }));
  const open = attempt.status === "IN_PROGRESS" && attempt.sectionEndsAt;
  const questions = open
    ? await db.apMockQuestion.findMany({ where: { mockId: attempt.mockId, section: attempt.sectionIndex }, orderBy: { order: "asc" }, select: { id: true, type: true, prompt: true, choices: true, marks: true, wordLimit: true, stimulus: true, stimulusImageId: true, imageId: true, choiceImageIds: true } })
    : [];
  const images = await imageRefs([...questions.flatMap((q) => [q.imageId, q.stimulusImageId, ...parseChoiceImageIds(q.choiceImageIds, 6)]), mock.referenceImageId]);
  const answers = open ? await db.apAttemptAnswer.findMany({ where: { attemptId, questionId: { in: questions.map((q) => q.id) } } }) : [];
  return {
    attemptId,
    studentName: me?.name ?? "",
    mockTitle: mock.title,
    subjectName: mock.subject.name,
    status: attempt.status,
    sections,
    sectionIndex: attempt.sectionIndex,
    sectionEndsAt: capAt(attempt.sectionEndsAt, attempt.stopAt)?.toISOString() ?? null,
    breakEndsAt: capAt(attempt.breakEndsAt, attempt.stopAt)?.toISOString() ?? null,
    serverNow: new Date().toISOString(),
    classExam: attempt.assignmentId ? await classExamInfo(attempt.assignmentId, attempt.stopAt) : null,
    calculator: mock.calculator,
    scratchNotes: mock.scratchNotes,
    textToSpeech: accommodation?.textToSpeech ?? false,
    extraTimePercent: accommodation?.extraTimePercent ?? 0,
    reference: mock.reference || mock.referenceImageId ? { text: mock.reference, image: (mock.referenceImageId && images.get(mock.referenceImageId)) || null } : null,
    questions: questions.map((q) => ({
      id: q.id,
      type: q.type,
      prompt: q.prompt,
      choices: parseChoices(q.choices),
      marks: q.marks,
      wordLimit: q.wordLimit,
      stimulus: q.stimulus,
      stimulusImage: (q.stimulusImageId && images.get(q.stimulusImageId)) || null,
      image: (q.imageId && images.get(q.imageId)) || null,
      choiceImages: choiceImagesOf(q, images),
    })),
    answers: Object.fromEntries(answers.map((a) => [a.questionId, { response: a.response, flagged: a.flagged }])),
  };
}

export type AnswerInput = { questionId: string; response?: string | null; flagged?: boolean };

/** Autosave: only the open section, only before its time (plus a short grace) runs out. */
export async function saveAnswers(user: ApViewer, attemptId: string, input: AnswerInput[]) {
  const attempt = await ownAttempt(user, attemptId);
  need(attempt.status === "IN_PROGRESS" && attempt.sectionEndsAt, "This section is closed; answers can no longer be changed.");
  const ids = [...new Set(input.map((a) => a.questionId))].slice(0, 200);
  const questions = await db.apMockQuestion.findMany({ where: { id: { in: ids }, mockId: attempt.mockId, section: attempt.sectionIndex } });
  const byId = new Map(questions.map((q) => [q.id, q]));
  let saved = 0;
  for (const a of input) {
    const q = byId.get(a.questionId);
    if (!q) continue;
    const data: { response?: string | null; flagged?: boolean } = {};
    if (a.response !== undefined) {
      if (a.response === null || a.response === "") data.response = null;
      else if (q.type === "MCQ") {
        const letter = String(a.response).trim().toUpperCase();
        if (!choiceLetters(parseChoices(q.choices).length).includes(letter as never)) continue;
        data.response = letter;
      } else data.response = clipToWords(String(a.response).slice(0, 50_000), q.wordLimit);
    }
    if (typeof a.flagged === "boolean") data.flagged = a.flagged;
    await db.apAttemptAnswer.upsert({ where: { attemptId_questionId: { attemptId, questionId: q.id } }, create: { attemptId, questionId: q.id, ...data }, update: data });
    saved += 1;
  }
  if (saved) {
    await db.apAttempt.update({ where: { id: attemptId }, data: { autosavedAt: new Date() } });
    await logEvent(attemptId, "autosave", { count: saved, section: attempt.sectionIndex });
  }
  return { saved };
}

/** Unscheduled breaks and exits are recorded for the teacher (the clock keeps running either way). */
export async function logRunnerEvent(user: ApViewer, attemptId: string, kind: "unscheduled-break" | "resume" | "exit") {
  const attempt = await ownAttempt(user, attemptId);
  if (attempt.status === "IN_PROGRESS") await logEvent(attemptId, kind);
}

/** Leaving the tab is only recorded (a soft signal for the marker), never punished. */
export async function logTabSwitch(user: ApViewer, attemptId: string) {
  const attempt = await ownAttempt(user, attemptId);
  if (attempt.status !== "IN_PROGRESS") return;
  await db.apAttempt.update({ where: { id: attemptId }, data: { tabSwitches: { increment: 1 } } });
  await logEvent(attemptId, "tab");
}

/** Closes the open section early (it locks); after the last one the attempt is submitted. */
export async function finishSection(user: ApViewer, attemptId: string) {
  const attempt = await ownAttempt(user, attemptId);
  if (attempt.status !== "IN_PROGRESS" || !attempt.sectionEndsAt) return;
  const sections = parseSections(attempt.mock.sections);
  if (attempt.sectionIndex >= sections.length - 1) return submitInternal(attemptId, "student");
  await closeSection(attempt, new Date(), "student");
}

/** Leaves the break screen: the next section's clock starts now. */
export async function startNextSection(user: ApViewer, attemptId: string) {
  const attempt = await ownAttempt(user, attemptId);
  if (attempt.status !== "IN_PROGRESS" || attempt.sectionEndsAt) return;
  await openSection(attempt, new Date(), "student");
}

/** "Sınavı bitir": locks the whole attempt and sends it to the teacher's marking queue. */
export async function submitAttempt(user: ApViewer, attemptId: string) {
  const attempt = await ownAttempt(user, attemptId);
  if (attempt.status === "IN_PROGRESS") await submitInternal(attemptId, "student");
}

async function submitInternal(attemptId: string, reason: "student" | "time") {
  const attempt = await db.apAttempt.findUniqueOrThrow({ where: { id: attemptId }, include: { mock: { select: { id: true, title: true, ownerTeacherId: true, questions: { select: { marks: true } } } } } });
  const maxScore = attempt.mock.questions.reduce((s, q) => s + q.marks, 0);
  const changed = await db.apAttempt.updateMany({ where: { id: attemptId, status: "IN_PROGRESS" }, data: { status: "SUBMITTED", submittedAt: new Date(), sectionEndsAt: null, maxScore } });
  if (!changed.count) return;
  await logEvent(attemptId, "submit", { reason });
  await notify(attempt.mock.ownerTeacherId, {
    title: "AP mock waiting to be marked",
    body: `A new attempt was submitted for "${attempt.mock.title}".`,
    href: `/admin/ap/degerlendirme?mock=${attempt.mock.id}`,
    category: "ADMIN",
    key: `ap-queue:${attempt.mock.id}`,
  }).catch(() => undefined);
}

/** The student's own attempts; the score shows only once the attempt is marked. */
export async function myAttempts(user: ApViewer) {
  const rows = await db.apAttempt.findMany({ where: { userId: user.id }, orderBy: { startedAt: "desc" }, include: { mock: { select: { id: true, title: true, sections: true, ownerTeacherId: true, subject: { select: { name: true } } } } } });
  const settled = await Promise.all(rows.map((r) => settleOverdue(r as unknown as AttemptRow)));
  return settled.map((r, i) => ({
    id: r.id,
    status: r.status,
    startedAt: r.startedAt,
    submittedAt: r.submittedAt,
    markedAt: r.markedAt,
    score: r.status === "MARKED" ? r.score : null,
    maxScore: r.maxScore,
    mockId: rows[i].mock.id,
    mockTitle: rows[i].mock.title,
    subjectName: rows[i].mock.subject.name,
  }));
}

/** A marked result for its student: their answers, the score and comment for each question. No answer keys. */
export async function resultForStudent(user: ApViewer, attemptId: string) {
  const attempt = await ownAttempt(user, attemptId);
  const base = { id: attempt.id, status: attempt.status, mockTitle: attempt.mock.title, submittedAt: attempt.submittedAt, markedAt: attempt.markedAt };
  if (attempt.status !== "MARKED") return { ...base, score: null, maxScore: attempt.maxScore, items: [] };
  const [questions, answers, marks] = await Promise.all([
    db.apMockQuestion.findMany({ where: { mockId: attempt.mockId }, orderBy: [{ section: "asc" }, { order: "asc" }], select: { id: true, section: true, type: true, prompt: true, choices: true, marks: true, stimulus: true, stimulusImageId: true, imageId: true, choiceImageIds: true } }),
    db.apAttemptAnswer.findMany({ where: { attemptId } }),
    db.apMark.findMany({ where: { attemptId }, select: { questionId: true, score: true, comment: true } }),
  ]);
  const answerOf = new Map(answers.map((a) => [a.questionId, a.response]));
  const markOf = new Map(marks.map((m) => [m.questionId, m]));
  return {
    ...base,
    score: attempt.score,
    maxScore: attempt.maxScore,
    items: questions.map((q) => ({
      id: q.id,
      section: q.section,
      type: q.type,
      prompt: q.prompt,
      stimulus: q.stimulus,
      stimulusImageId: q.stimulusImageId,
      imageId: q.imageId,
      choices: parseChoices(q.choices),
      choiceImageIds: parseChoiceImageIds(q.choiceImageIds, parseChoices(q.choices).length),
      marks: q.marks,
      response: answerOf.get(q.id) ?? null,
      score: markOf.get(q.id)?.score ?? 0,
      comment: markOf.get(q.id)?.comment ?? null,
    })),
  };
}

// ---------------------------------------------------------------------------------------------
// Materials
// ---------------------------------------------------------------------------------------------

export type MaterialView = { id: string; title: string; description: string | null; subjectName: string; isFree: boolean; open: boolean };

/**
 * Materials the viewer may see, each marked open or locked:
 *  - AP-only students (no Netfener plan chosen): none — they see AP mocks only;
 *  - Ücretsiz plan: free-flagged ones open, the rest locked with an upgrade message;
 *  - a paid plan: all open; students only see their own AP subjects;
 *  - teachers: free-flagged ones and their own, nothing else; admins: everything.
 */
export async function materialsFor(user: ApViewer): Promise<{ items: MaterialView[]; reason: "ap-only" | "upgrade" | null }> {
  const subjectName = { subject: { select: { name: true } } } as const;
  const view = (m: { id: string; title: string; description: string | null; isFree: boolean; subject: { name: string } }, open: boolean): MaterialView => ({ id: m.id, title: m.title, description: m.description, subjectName: m.subject.name, isFree: m.isFree, open });
  if (isAdmin(user)) return { items: (await db.apMaterial.findMany({ include: subjectName, orderBy: { createdAt: "desc" } })).map((m) => view(m, true)), reason: null };
  if (isTeacher(user)) {
    const rows = await db.apMaterial.findMany({ where: { isPublished: true, OR: [{ isFree: true }, { ownerTeacherId: user.id }] }, include: subjectName, orderBy: { createdAt: "desc" } });
    return { items: rows.map((m) => view(m, true)), reason: null };
  }
  if (!isStudent(user)) return { items: [], reason: null };
  const standing = await apStanding(user);
  if (!standing.planned) return { items: [], reason: "ap-only" };
  const subjectIds = await myApSubjectIds(user.id);
  const rows = await db.apMaterial.findMany({ where: { isPublished: true, subjectId: { in: subjectIds } }, include: subjectName, orderBy: { createdAt: "desc" } });
  const items = rows.map((m) => view(m, standing.paid || m.isFree));
  return { items, reason: items.some((m) => !m.open) ? "upgrade" : null };
}

/** The address of a material, only when materialsFor would show it open. */
export async function openMaterial(user: ApViewer, materialId: string) {
  const { items } = await materialsFor(user);
  if (!items.some((m) => m.id === materialId && m.open)) return null;
  return (await db.apMaterial.findUnique({ where: { id: materialId }, select: { url: true } }))?.url ?? null;
}

export async function createMaterial(user: ApViewer, input: { subjectId: string; title: string; description?: string; url: string; isFree: boolean; ownerTeacherId?: string | null }) {
  need(isAdmin(user));
  const title = input.title.trim().slice(0, 200);
  const url = input.url.trim();
  need(title && /^(https:\/\/|\/(?!\/))/.test(url), "A title and a link starting with https:// are required.");
  return db.apMaterial.create({ data: { subjectId: input.subjectId, title, description: input.description?.trim().slice(0, 1000) || null, url, isFree: input.isFree, ownerTeacherId: input.ownerTeacherId || null } });
}

export async function setMaterialFree(user: ApViewer, materialId: string, isFree: boolean) {
  need(isAdmin(user));
  await db.apMaterial.update({ where: { id: materialId }, data: { isFree } });
}

export async function deleteMaterial(user: ApViewer, materialId: string) {
  need(isAdmin(user));
  await db.apMaterial.delete({ where: { id: materialId } });
}

// ---------------------------------------------------------------------------------------------
// Teachers: writing mocks
// ---------------------------------------------------------------------------------------------

async function manageableMock(user: ApViewer, mockId: string) {
  need(isTeacher(user) || isAdmin(user));
  const mock = await db.apMock.findUnique({ where: { id: mockId } });
  need(mock && (isAdmin(user) || mock.ownerTeacherId === user.id), "Mock not found.");
  return mock;
}

/** Teachers: their own mocks. Admins: all of them. */
export async function listManagedMocks(user: ApViewer) {
  if (!isTeacher(user) && !isAdmin(user)) return [];
  return db.apMock.findMany({
    where: isAdmin(user) ? {} : { ownerTeacherId: user.id },
    orderBy: { updatedAt: "desc" },
    include: { subject: { select: { name: true } }, ownerTeacher: { select: { name: true } }, _count: { select: { questions: true, attempts: true } } },
  });
}

/** The full mock with answer keys and rubrics, for its owner or an admin. */
export async function mockForEditing(user: ApViewer, mockId: string) {
  const mock = await manageableMock(user, mockId);
  const [questions, subject, attempts] = await Promise.all([
    db.apMockQuestion.findMany({ where: { mockId }, orderBy: [{ section: "asc" }, { order: "asc" }] }),
    db.apSubject.findUniqueOrThrow({ where: { id: mock.subjectId } }),
    db.apAttempt.groupBy({ by: ["status"], where: { mockId }, _count: true }),
  ]);
  const count = (s: string) => attempts.find((a) => a.status === s)?._count ?? 0;
  return {
    ...mock,
    sections: parseSections(mock.sections),
    subject,
    questions: questions.map((q) => ({ ...q, choices: parseChoices(q.choices), choiceImageIds: parseChoiceImageIds(q.choiceImageIds, parseChoices(q.choices).length) })),
    attemptCounts: { inProgress: count("IN_PROGRESS"), submitted: count("SUBMITTED"), marked: count("MARKED") },
  };
}

export type MockInput = { subjectId: string; title: string; description?: string | null; sections: unknown; calculator?: boolean; scratchNotes?: boolean; reference?: string | null; referenceImageId?: string | null; breakMinutes?: number };

function cleanMockInput(input: MockInput) {
  const title = input.title.trim().slice(0, 200);
  const sections = parseSections(input.sections);
  need(title, "A mock title is required.");
  need(sections.length, "At least one section (with a name and time) is required.");
  return { title, sections, description: input.description?.trim().slice(0, 4000) || null };
}

export async function createMock(user: ApViewer, input: MockInput) {
  need(isTeacher(user) || isAdmin(user));
  const { title, sections, description } = cleanMockInput(input);
  const subject = await db.apSubject.findUnique({ where: { id: input.subjectId } });
  need(subject, "Choose a subject.");
  return db.apMock.create({
    data: {
      subjectId: subject.id,
      ownerTeacherId: user.id,
      title,
      description,
      sections,
      timeLimitMinutes: totalMinutes(sections),
      calculator: Boolean(input.calculator) && subject.isMath,
      scratchNotes: Boolean(input.scratchNotes),
      reference: input.reference?.trim().slice(0, 20_000) || null,
      breakMinutes: cleanBreak(input.breakMinutes),
    },
  });
}

/** Break length in minutes: 0 (untimed) to 60; 10 when not given. */
const cleanBreak = (m: number | undefined) => (m === undefined || !Number.isFinite(m) ? 10 : Math.min(Math.max(Math.round(m), 0), 60));

async function hasAttempts(mockId: string) {
  return (await db.apAttempt.count({ where: { mockId } })) > 0;
}

export async function updateMock(user: ApViewer, mockId: string, input: MockInput) {
  const mock = await manageableMock(user, mockId);
  const { title, sections, description } = cleanMockInput(input);
  const subject = await db.apSubject.findUniqueOrThrow({ where: { id: mock.subjectId } });
  // Once someone has started, the sections stay as they were (names and directions may still change).
  const old = parseSections(mock.sections);
  if (await hasAttempts(mockId)) need(old.length === sections.length && old.every((s, i) => s.minutes === sections[i].minutes), "Once students have started, the number of sections and their times cannot change.");
  const referenceImageId = input.referenceImageId || null;
  await checkImages(mockId, [referenceImageId]);
  return db.apMock.update({
    where: { id: mockId },
    data: {
      title,
      description,
      sections,
      timeLimitMinutes: totalMinutes(sections),
      calculator: Boolean(input.calculator) && subject.isMath,
      scratchNotes: Boolean(input.scratchNotes),
      reference: input.reference?.trim().slice(0, 20_000) || null,
      referenceImageId,
      breakMinutes: cleanBreak(input.breakMinutes),
    },
  });
}

/**
 * Teachers: draft → review (asks an admin to publish), review → draft, anything → archived.
 * Admins: may also publish (approve). Publishing needs questions in every section.
 */
export async function setMockStatus(user: ApViewer, mockId: string, status: ApMockStatus, note?: string | null) {
  const mock = await manageableMock(user, mockId);
  const wasInReview = mock.status === "REVIEW";
  if (status === "PUBLISHED" || status === "REVIEW") {
    const sections = parseSections(mock.sections);
    const counts = await db.apMockQuestion.groupBy({ by: ["section"], where: { mockId }, _count: true });
    need(sections.every((_, i) => counts.some((c) => c.section === i && c._count > 0)), "Every section needs at least one question.");
  }
  if (status === "PUBLISHED") need(isAdmin(user), "Publishing needs admin approval; send the mock for approval.");
  if (!isAdmin(user)) need(status === "REVIEW" || status === "DRAFT" || status === "ARCHIVED");
  await db.apMock.update({
    where: { id: mockId },
    data: { status, ...(status === "PUBLISHED" ? { publishedAt: mock.publishedAt ?? new Date(), approvedById: user.id } : {}) },
  });
  // An admin's decision on a mock sent for approval goes back to its teacher.
  if (wasInReview && isAdmin(user) && mock.ownerTeacherId !== user.id && (status === "PUBLISHED" || status === "DRAFT")) {
    const reason = (note ?? "").trim().slice(0, 500);
    const approved = status === "PUBLISHED";
    await notify(mock.ownerTeacherId, {
      category: "LESSON",
      title: approved ? `Denemeniz onaylandı: ${mock.title}` : `Denemeniz geri gönderildi: ${mock.title}`,
      body: approved ? "Deneme yayında; dersi ekleyen öğrenciler görebilir." : reason || "Düzenleyip yeniden onaya gönderin.",
      href: `/admin/ap/${mockId}`,
      key: `ap-review:${mockId}`,
      en: {
        title: approved ? `Your mock was approved: ${mock.title}` : `Your mock was sent back: ${mock.title}`,
        body: approved ? "It is published; students who added the subject can see it." : reason || "Edit it and send it for approval again.",
      },
    }).catch(() => undefined);
  }
  // The first time a mock is published, everyone who added its subject hears about it.
  if (status === "PUBLISHED" && !mock.publishedAt) {
    const send = () => announceNewMock(mockId).catch((e) => console.error("AP new-mock notice failed", e));
    try {
      after(send);
    } catch {
      void send();
    }
  }
}

/** In-app notice to every student with the subject; email to those with a verified address. Once each. */
export async function announceNewMock(mockId: string) {
  const mock = await db.apMock.findUnique({ where: { id: mockId }, select: { id: true, title: true, status: true, subjectId: true, subject: { select: { name: true } } } });
  if (!mock || mock.status !== "PUBLISHED") return 0;
  const students = await db.userApExam.findMany({ where: { subjectId: mock.subjectId, user: { role: "STUDENT", isActive: true } }, select: { user: { select: { id: true, name: true, email: true, emailVerifiedAt: true, locale: true } } } });
  const href = `${AP_HOME}/deneme/${mock.id}`;
  const site = getSiteUrl().replace(/\/$/, "");
  for (const { user } of students) {
    const tr = user.locale !== "en";
    await notify(user.id, { title: tr ? "Yeni bir AP denemesi hazır" : "A new AP mock is ready", body: tr ? `"${mock.title}" artık ${mock.subject.name} için açık.` : `"${mock.title}" is now open for ${mock.subject.name}.`, href, category: "LESSON", key: `ap-new-mock:${mock.id}` }).catch(() => undefined);
    if (user.emailVerifiedAt) await sendOnce(`ap-new-mock:${mock.id}:${user.id}`, "AP_NEW_MOCK", user.email, renderApNewMockEmail({ name: user.name, mockTitle: mock.title, subjectName: mock.subject.name, mockUrl: `${site}${href}`, siteUrl: site }, tr ? "tr" : "en")).catch(() => undefined);
  }
  return students.length;
}

export type QuestionInput = {
  section: number;
  type: "MCQ" | "FRQ";
  prompt: string;
  choices?: string[];
  answerKey?: string | null;
  rubric?: string | null;
  marks?: number;
  wordLimit?: number | null;
  stimulus?: string | null;
  stimulusImageId?: string | null;
  imageId?: string | null;
  /** MCQ: an image per choice, lined up with choices. */
  choiceImageIds?: (string | null)[];
};

function cleanQuestion(input: QuestionInput, sectionCount: number) {
  const prompt = input.prompt.trim().slice(0, 8000);
  need(prompt, "Question text is required.");
  need(Number.isInteger(input.section) && input.section >= 0 && input.section < sectionCount, "Choose a valid section.");
  need(input.type === "MCQ" || input.type === "FRQ");
  const marks = Math.round(Number(input.marks ?? 1));
  need(marks >= 1 && marks <= 100, "Marks must be from 1 to 100.");
  // A choice is kept when it has text or a picture; blank rows are dropped with their (empty) image slot.
  const pairs = input.type === "MCQ" ? (input.choices ?? []).map((c, i) => ({ text: c.trim(), image: input.choiceImageIds?.[i] || null })).filter((c) => c.text || c.image).slice(0, 6) : [];
  const choices = pairs.map((c) => c.text);
  const choiceImageIds = pairs.map((c) => c.image);
  if (input.type === "MCQ") need(choices.length >= 2, "A multiple-choice question needs at least two choices.");
  const key = input.type === "MCQ" && input.answerKey ? input.answerKey.trim().toUpperCase() : null;
  if (key) need(choiceLetters(choices.length).includes(key as never), "The correct answer must be one of the choices.");
  const wordLimit = input.type === "FRQ" && input.wordLimit ? Math.round(Number(input.wordLimit)) : null;
  if (wordLimit !== null) need(wordLimit > 0, "The word limit must be positive.");
  return {
    section: input.section,
    type: input.type,
    prompt,
    choices: input.type === "MCQ" ? choices : Prisma.DbNull,
    answerKey: key,
    rubric: input.rubric?.trim().slice(0, 4000) || null,
    marks,
    wordLimit,
    stimulus: input.stimulus?.trim().slice(0, 20_000) || null,
    stimulusImageId: input.stimulusImageId || null,
    imageId: input.imageId || null,
    choiceImageIds: choiceImageIds.some(Boolean) ? choiceImageIds : Prisma.DbNull,
  };
}

/** Every image a cleaned question points at. */
function questionImageIds(data: { imageId: string | null; stimulusImageId: string | null; choiceImageIds: unknown }) {
  return [data.imageId, data.stimulusImageId, ...(Array.isArray(data.choiceImageIds) ? (data.choiceImageIds as (string | null)[]) : [])];
}

/** Images on a question must be ones uploaded to the same mock. */
async function checkImages(mockId: string, ids: (string | null)[]) {
  const wanted = [...new Set(ids.filter((i): i is string => Boolean(i)))];
  if (!wanted.length) return;
  const found = await db.apImage.count({ where: { id: { in: wanted }, mockId } });
  need(found === wanted.length, "Choose images uploaded to this mock.");
}

export async function addQuestion(user: ApViewer, mockId: string, input: QuestionInput) {
  const mock = await manageableMock(user, mockId);
  need(!(await hasAttempts(mockId)), "Questions cannot be added once students have started.");
  const data = cleanQuestion(input, parseSections(mock.sections).length);
  await checkImages(mockId, questionImageIds(data));
  const order = await db.apMockQuestion.count({ where: { mockId, section: data.section } });
  return db.apMockQuestion.create({ data: { ...data, mockId, order } });
}

/**
 * Edits a question. The correct choice, rubric and wording may always change (a teacher may enter
 * or fix the key after students have answered); the type, choices, marks and section are fixed
 * once anyone has started.
 */
export async function updateQuestion(user: ApViewer, questionId: string, input: QuestionInput) {
  const question = await db.apMockQuestion.findUnique({ where: { id: questionId } });
  need(question, "Question not found.");
  const mock = await manageableMock(user, question.mockId);
  const data = cleanQuestion(input, parseSections(mock.sections).length);
  await checkImages(mock.id, questionImageIds(data));
  if (await hasAttempts(mock.id)) {
    const same = data.type === question.type && data.marks === question.marks && data.section === question.section && JSON.stringify(data.type === "MCQ" ? data.choices : []) === JSON.stringify(question.type === "MCQ" ? parseChoices(question.choices) : []);
    need(same, "Once students have started, only the question text, the correct answer and the rubric can change.");
  }
  return db.apMockQuestion.update({ where: { id: questionId }, data });
}

export async function deleteQuestion(user: ApViewer, questionId: string) {
  const question = await db.apMockQuestion.findUnique({ where: { id: questionId } });
  need(question, "Question not found.");
  await manageableMock(user, question.mockId);
  need(!(await hasAttempts(question.mockId)), "Questions cannot be deleted once students have started.");
  await db.apMockQuestion.delete({ where: { id: questionId } });
}

/** Adds every question in the CSV, or none if any line has a problem. */
export async function importQuestionsCsv(user: ApViewer, mockId: string, csv: string) {
  const mock = await manageableMock(user, mockId);
  need(!(await hasAttempts(mockId)), "Questions cannot be added once students have started.");
  const { questions, errors } = questionsFromCsv(csv, parseSections(mock.sections).length);
  if (errors.length) return { added: 0, errors };
  if (!questions.length) return { added: 0, errors: ["The file has no questions."] };
  await db.$transaction(async (tx) => {
    const next = new Map<number, number>();
    for (const q of questions) {
      if (!next.has(q.section)) next.set(q.section, await tx.apMockQuestion.count({ where: { mockId, section: q.section } }));
      const order = next.get(q.section)!;
      next.set(q.section, order + 1);
      await tx.apMockQuestion.create({ data: { mockId, section: q.section, type: q.type, prompt: q.prompt, stimulus: q.stimulus, choices: q.type === "MCQ" ? q.choices : Prisma.DbNull, answerKey: q.answerKey, rubric: q.rubric, marks: q.marks, wordLimit: q.wordLimit, order } });
    }
  });
  return { added: questions.length, errors: [] as string[] };
}

/**
 * A whole draft mock from one CSV: its sections come from the section numbers in the file (see
 * sectionsFromCsv) and every question is added with it. Nothing is created if any line has a problem.
 */
export async function createMockFromCsv(user: ApViewer, input: { subjectId: string; title: string; csv: string }) {
  need(isTeacher(user) || isAdmin(user));
  const title = input.title.trim().slice(0, 200);
  need(title, "A mock title is required.");
  const subject = await db.apSubject.findUnique({ where: { id: input.subjectId } });
  need(subject, "Choose a subject.");
  const shaped = sectionsFromCsv(input.csv);
  if (shaped.errors.length) return { mockId: null, added: 0, errors: shaped.errors };
  const { questions, errors } = questionsFromCsv(input.csv, shaped.sections.length);
  if (errors.length) return { mockId: null, added: 0, errors };
  if (!questions.length) return { mockId: null, added: 0, errors: ["The file has no questions."] };
  const mock = await db.$transaction(async (tx) => {
    const created = await tx.apMock.create({
      data: { subjectId: subject.id, ownerTeacherId: user.id, title, sections: shaped.sections, timeLimitMinutes: totalMinutes(shaped.sections), calculator: false, scratchNotes: false, breakMinutes: cleanBreak(undefined) },
    });
    const next = new Map<number, number>();
    await tx.apMockQuestion.createMany({
      data: questions.map((q) => {
        const order = next.get(q.section) ?? 0;
        next.set(q.section, order + 1);
        return { mockId: created.id, section: q.section, type: q.type, prompt: q.prompt, stimulus: q.stimulus, choices: q.type === "MCQ" ? q.choices : Prisma.DbNull, answerKey: q.answerKey, rubric: q.rubric, marks: q.marks, wordLimit: q.wordLimit, order };
      }),
    });
    return created;
  });
  return { mockId: mock.id, added: questions.length, errors: [] as string[] };
}

// ---------------------------------------------------------------------------------------------
// Teachers: marking
// ---------------------------------------------------------------------------------------------

/** Teachers mark attempts on their own mocks only. Admins may help on any. */
async function markableMock(user: ApViewer, mockId: string) {
  need(isTeacher(user) || isAdmin(user));
  const mock = await db.apMock.findUnique({ where: { id: mockId }, select: { id: true, title: true, ownerTeacherId: true } });
  need(mock && (isAdmin(user) || mock.ownerTeacherId === user.id), "Mock not found.");
  return mock;
}

/**
 * "Değerlendir": marks the multiple-choice answers of every submitted attempt on the mock against
 * the teacher's answer keys. Written answers stay for the teacher to mark one by one; an attempt is
 * finished (and the student told) once every question has a mark.
 */
export async function markMultipleChoice(user: ApViewer, mockId: string) {
  await markableMock(user, mockId);
  const mcqs = await db.apMockQuestion.findMany({ where: { mockId, type: "MCQ" }, select: { id: true, answerKey: true, marks: true } });
  const missing = mcqs.filter((q) => !q.answerKey).length;
  need(!missing, `${missing} multiple-choice question(s) have no correct answer yet.`);
  const attempts = await db.apAttempt.findMany({ where: { mockId, status: "SUBMITTED" }, select: { id: true, answers: { select: { questionId: true, response: true } } } });
  let finished = 0;
  for (const attempt of attempts) {
    const response = new Map(attempt.answers.map((a) => [a.questionId, a.response]));
    await db.$transaction(
      mcqs.map((q) => {
        const score = scoreChoice(response.get(q.id), q.answerKey, q.marks);
        return db.apMark.upsert({
          where: { attemptId_questionId: { attemptId: attempt.id, questionId: q.id } },
          create: { attemptId: attempt.id, questionId: q.id, markerTeacherId: user.id, score },
          update: { markerTeacherId: user.id, score, markedAt: new Date() },
        });
      }),
    );
    if (await finishIfComplete(attempt.id)) finished += 1;
  }
  return { attempts: attempts.length, finished };
}

export async function markingQueue(user: ApViewer, filter: { mockId?: string; from?: Date; to?: Date } = {}) {
  if (!isTeacher(user) && !isAdmin(user)) return [];
  const rows = await db.apAttempt.findMany({
    where: {
      status: "SUBMITTED",
      mock: isAdmin(user) ? {} : { ownerTeacherId: user.id },
      ...(filter.mockId ? { mockId: filter.mockId } : {}),
      ...(filter.from || filter.to ? { submittedAt: { ...(filter.from ? { gte: filter.from } : {}), ...(filter.to ? { lte: filter.to } : {}) } } : {}),
    },
    orderBy: { submittedAt: "asc" },
    include: { user: { select: { name: true } }, mock: { select: { id: true, title: true, _count: { select: { questions: true } } } }, _count: { select: { marks: true } } },
  });
  return rows.map((r) => ({ id: r.id, studentName: r.user.name, mockId: r.mock.id, mockTitle: r.mock.title, submittedAt: r.submittedAt, tabSwitches: r.tabSwitches, toMark: r.mock._count.questions - r._count.marks }));
}

export type ApResultsFilter = { mockId?: string; subjectId?: string; from?: Date; to?: Date };

/**
 * Fully marked attempts on the teacher's own mocks (every mock for an admin), newest first, with
 * each student's score. `from`/`to` filter by when the attempt was submitted.
 */
export async function apResults(user: ApViewer, filter: ApResultsFilter = {}) {
  if (!isTeacher(user) && !isAdmin(user)) return [];
  const rows = await db.apAttempt.findMany({
    where: {
      status: "MARKED",
      mock: { ...(isAdmin(user) ? {} : { ownerTeacherId: user.id }), ...(filter.subjectId ? { subjectId: filter.subjectId } : {}) },
      ...(filter.mockId ? { mockId: filter.mockId } : {}),
      ...(filter.from || filter.to ? { submittedAt: { ...(filter.from ? { gte: filter.from } : {}), ...(filter.to ? { lte: filter.to } : {}) } } : {}),
    },
    orderBy: [{ markedAt: "desc" }, { submittedAt: "desc" }],
    take: 2000,
    include: { user: { select: { name: true } }, mock: { select: { id: true, title: true, subject: { select: { id: true, name: true } } } } },
  });
  return rows.map((r) => ({
    id: r.id,
    studentId: r.userId,
    studentName: r.user.name,
    mockId: r.mock.id,
    mockTitle: r.mock.title,
    subjectId: r.mock.subject.id,
    subjectName: r.mock.subject.name,
    submittedAt: r.submittedAt,
    markedAt: r.markedAt,
    score: r.score ?? 0,
    maxScore: r.maxScore,
    percent: pct(r.score ?? 0, r.maxScore),
    tabSwitches: r.tabSwitches,
  }));
}

/** One attempt beside the questions, keys and rubrics; only for the mock's owner (or an admin). */
export async function attemptForMarking(user: ApViewer, attemptId: string) {
  const attempt = await db.apAttempt.findUnique({ where: { id: attemptId }, include: { user: { select: { name: true } } } });
  need(attempt && attempt.status !== "IN_PROGRESS", "Mock not found.");
  const mock = await markableMock(user, attempt.mockId);
  const [questions, answers, marks, full] = await Promise.all([
    db.apMockQuestion.findMany({ where: { mockId: mock.id }, orderBy: [{ section: "asc" }, { order: "asc" }] }),
    db.apAttemptAnswer.findMany({ where: { attemptId } }),
    db.apMark.findMany({ where: { attemptId } }),
    db.apMock.findUniqueOrThrow({ where: { id: mock.id }, select: { sections: true } }),
  ]);
  const answerOf = new Map(answers.map((a) => [a.questionId, a]));
  const markOf = new Map(marks.map((m) => [m.questionId, m]));
  return {
    id: attempt.id,
    status: attempt.status,
    studentName: attempt.user.name,
    submittedAt: attempt.submittedAt,
    tabSwitches: attempt.tabSwitches,
    mockId: mock.id,
    mockTitle: mock.title,
    sections: parseSections(full.sections),
    items: questions.map((q) => ({
      id: q.id,
      section: q.section,
      type: q.type,
      prompt: q.prompt,
      stimulus: q.stimulus,
      stimulusImageId: q.stimulusImageId,
      imageId: q.imageId,
      choices: parseChoices(q.choices),
      choiceImageIds: parseChoiceImageIds(q.choiceImageIds, parseChoices(q.choices).length),
      answerKey: q.answerKey,
      rubric: q.rubric,
      marks: q.marks,
      wordLimit: q.wordLimit,
      response: answerOf.get(q.id)?.response ?? null,
      flagged: answerOf.get(q.id)?.flagged ?? false,
      score: markOf.get(q.id)?.score ?? null,
      comment: markOf.get(q.id)?.comment ?? null,
    })),
  };
}

/** A score (0 … the question's marks) and comment for one written answer. */
export async function markQuestion(user: ApViewer, attemptId: string, questionId: string, score: number, comment?: string | null) {
  const attempt = await db.apAttempt.findUnique({ where: { id: attemptId } });
  need(attempt && attempt.status === "SUBMITTED", "This attempt is not open for marking.");
  await markableMock(user, attempt.mockId);
  const question = await db.apMockQuestion.findFirst({ where: { id: questionId, mockId: attempt.mockId } });
  need(question, "Question not found.");
  need(question.type === "FRQ", "Multiple-choice questions are marked against the answer key with the \"Mark\" button.");
  need(Number.isFinite(score) && score >= 0 && score <= question.marks, `The score must be from 0 to ${question.marks}.`);
  const data = { markerTeacherId: user.id, score: Math.round(score * 2) / 2, comment: comment?.trim().slice(0, 4000) || null };
  await db.apMark.upsert({ where: { attemptId_questionId: { attemptId, questionId } }, create: { attemptId, questionId, ...data }, update: { ...data, markedAt: new Date() } });
  return finishIfComplete(attemptId);
}

/** Once every question has a mark: total it, lock it as marked and tell the student (link only, no score). */
async function finishIfComplete(attemptId: string) {
  const attempt = await db.apAttempt.findUniqueOrThrow({ where: { id: attemptId }, include: { mock: { select: { title: true, _count: { select: { questions: true } } } }, user: { select: { id: true, name: true, email: true, locale: true } } } });
  if (attempt.status !== "SUBMITTED") return false;
  const marks = await db.apMark.findMany({ where: { attemptId }, select: { score: true } });
  if (marks.length < attempt.mock._count.questions) return false;
  const score = marks.reduce((s, m) => s + m.score, 0);
  const changed = await db.apAttempt.updateMany({ where: { id: attemptId, status: "SUBMITTED" }, data: { status: "MARKED", score, markedAt: new Date() } });
  if (!changed.count) return false;
  await logEvent(attemptId, "marked");
  const href = `${AP_HOME}/sonuc/${attemptId}`;
  const tr = attempt.user.locale !== "en";
  await notify(attempt.user.id, { title: tr ? "AP denemen değerlendirildi" : "Your AP mock has been marked", body: tr ? `"${attempt.mock.title}" sonucun hazır.` : `Your result for "${attempt.mock.title}" is ready.`, href, category: "RESULT", key: `ap-marked:${attemptId}` }).catch(() => undefined);
  const site = getSiteUrl().replace(/\/$/, "");
  await sendOnce(`ap-marked:${attemptId}`, "AP_MARKED", attempt.user.email, renderApMarkedEmail({ name: attempt.user.name, mockTitle: attempt.mock.title, resultUrl: `${site}${href}`, siteUrl: site }, tr ? "tr" : "en"));
  return true;
}

// ---------------------------------------------------------------------------------------------
// Images (questions, passages, reference sheets)
// ---------------------------------------------------------------------------------------------

/** `src` is set only by the browser-only test preview (sample images); real images use /ap/image/{id}. */
export type ApImageRef = { id: string; alt: string; width: number; height: number; src?: string };

const IMAGE_MAX_BYTES = 3_500_000;

async function imageRefs(ids: (string | null)[]) {
  const wanted = [...new Set(ids.filter((i): i is string => Boolean(i)))];
  if (!wanted.length) return new Map<string, ApImageRef>();
  const rows = await db.apImage.findMany({ where: { id: { in: wanted } }, select: { id: true, alt: true, width: true, height: true } });
  return new Map(rows.map((r) => [r.id, r]));
}

/** The pictures of a question's choices, lined up with its choices. */
function choiceImagesOf(q: { choices: unknown; choiceImageIds: unknown }, images: Map<string, ApImageRef>) {
  const ids = parseChoiceImageIds(q.choiceImageIds, parseChoices(q.choices).length);
  return ids.some(Boolean) ? ids.map((id) => (id && images.get(id)) || null) : undefined;
}

/** Uploads an image to a mock: resized to at most 1600 px wide and stored as WebP. */
export async function uploadImage(user: ApViewer, mockId: string, file: { bytes: Uint8Array; alt: string }) {
  await manageableMock(user, mockId);
  need(file.bytes.byteLength > 0 && file.bytes.byteLength <= IMAGE_MAX_BYTES, "Choose an image up to 3.5 MB.");
  const sharp = (await import("sharp")).default;
  let out: { data: Buffer; info: { width: number; height: number } };
  try {
    out = await sharp(file.bytes, { limitInputPixels: 40_000_000 }).rotate().resize({ width: 1600, withoutEnlargement: true }).webp({ quality: 85 }).toBuffer({ resolveWithObject: true });
  } catch {
    throw new ApError("That file is not an image we can read (use PNG, JPG, GIF or WebP).");
  }
  return db.apImage.create({
    data: { mockId, uploaderId: user.id, mime: "image/webp", alt: file.alt.trim().slice(0, 300), bytes: new Uint8Array(out.data), width: out.info.width, height: out.info.height },
    select: { id: true },
  });
}

export async function listImages(user: ApViewer, mockId: string) {
  await manageableMock(user, mockId);
  return db.apImage.findMany({ where: { mockId }, select: { id: true, alt: true, width: true, height: true, createdAt: true }, orderBy: { createdAt: "asc" } });
}

/** Removes an image that no question or reference sheet uses. */
export async function deleteImage(user: ApViewer, imageId: string) {
  const image = await db.apImage.findUnique({ where: { id: imageId }, select: { mockId: true } });
  need(image, "Image not found.");
  await manageableMock(user, image.mockId);
  const onChoice = (await db.apMockQuestion.findMany({ where: { mockId: image.mockId, NOT: { choiceImageIds: { equals: Prisma.DbNull } } }, select: { choiceImageIds: true } })).some((q) => parseChoiceImageIds(q.choiceImageIds, 6).includes(imageId));
  const used = onChoice ? 1 : await db.apMockQuestion.count({ where: { OR: [{ imageId }, { stimulusImageId: imageId }] } });
  const reference = await db.apMock.count({ where: { referenceImageId: imageId } });
  need(!used && !reference, "This image is used in the mock; remove it from the questions first.");
  await db.apImage.delete({ where: { id: imageId } });
}

/**
 * The image bytes, only for those who may see the mock: its owner and admins, and students who
 * have an attempt on it (the exam screen and results).
 */
export async function imageForViewer(user: ApViewer, imageId: string) {
  const image = await db.apImage.findUnique({ where: { id: imageId }, include: { mock: { select: { ownerTeacherId: true } } } });
  if (!image) return null;
  const allowed =
    isAdmin(user) ||
    (isTeacher(user) && image.mock.ownerTeacherId === user.id) ||
    (isStudent(user) && (await db.apAttempt.count({ where: { mockId: image.mockId, userId: user.id } })) > 0);
  return allowed ? { bytes: image.bytes, mime: image.mime } : null;
}

// ---------------------------------------------------------------------------------------------
// Accommodations (admins approve them per student)
// ---------------------------------------------------------------------------------------------

export const EXTRA_TIME_OPTIONS = [0, 50, 100] as const;

export async function getAccommodation(userId: string) {
  return db.apAccommodation.findUnique({ where: { userId } });
}

export async function listAccommodations(user: ApViewer) {
  need(isAdmin(user));
  return db.apAccommodation.findMany({ include: { user: { select: { name: true, email: true } } }, orderBy: { updatedAt: "desc" } });
}

/** Sets a student's accommodations by email; with no extra time and no read-aloud the record is removed. */
export async function setAccommodation(user: ApViewer, input: { email: string; extraTimePercent: number; textToSpeech: boolean }) {
  need(isAdmin(user));
  const student = await db.user.findUnique({ where: { email: input.email.trim().toLowerCase() }, select: { id: true, role: true } });
  need(student && student.role === "STUDENT", "No student account with that email.");
  need((EXTRA_TIME_OPTIONS as readonly number[]).includes(input.extraTimePercent), "Extra time must be 0%, 50% or 100%.");
  if (!input.extraTimePercent && !input.textToSpeech) {
    await db.apAccommodation.deleteMany({ where: { userId: student.id } });
    return null;
  }
  const data = { extraTimePercent: input.extraTimePercent, textToSpeech: input.textToSpeech, updatedById: user.id };
  return db.apAccommodation.upsert({ where: { userId: student.id }, create: { userId: student.id, ...data }, update: data });
}

// ---------------------------------------------------------------------------------------------
// Reports
// ---------------------------------------------------------------------------------------------

const pct = (score: number | null, max: number) => (score !== null && max > 0 ? Math.round((score / max) * 100) : null);

/** A student's report per added AP exam: mocks taken, marked, average, best and latest score (%). */
export async function studentReport(user: ApViewer) {
  const [subjects, attempts] = await Promise.all([
    db.userApExam.findMany({ where: { userId: user.id }, include: { subject: { select: { id: true, name: true } } }, orderBy: { subject: { sortOrder: "asc" } } }),
    db.apAttempt.findMany({ where: { userId: user.id, status: { not: "IN_PROGRESS" } }, select: { status: true, score: true, maxScore: true, markedAt: true, submittedAt: true, mock: { select: { subjectId: true, title: true } } }, orderBy: { submittedAt: "asc" } }),
  ]);
  return subjects.map(({ subject }) => {
    const mine = attempts.filter((a) => a.mock.subjectId === subject.id);
    const marked = mine.filter((a) => a.status === "MARKED").map((a) => ({ pct: pct(a.score, a.maxScore) ?? 0, title: a.mock.title, at: a.markedAt }));
    return {
      subjectId: subject.id,
      name: subject.name,
      taken: mine.length,
      waiting: mine.length - marked.length,
      marked: marked.length,
      average: marked.length ? Math.round(marked.reduce((s, m) => s + m.pct, 0) / marked.length) : null,
      best: marked.length ? Math.max(...marked.map((m) => m.pct)) : null,
      latest: marked.at(-1) ?? null,
      trend: marked.map((m) => m.pct),
    };
  });
}

/**
 * A teacher's report per added AP exam, over their own mocks (admins: every mock): mocks written
 * and published, students who took them, attempts waiting to be marked, marked, average score (%).
 */
export async function teacherReport(user: ApViewer) {
  if (!isTeacher(user) && !isAdmin(user)) return [];
  const subjects = await db.userApExam.findMany({ where: { userId: user.id }, include: { subject: { select: { id: true, name: true } } }, orderBy: { subject: { sortOrder: "asc" } } });
  const ids = subjects.map((s) => s.subjectId);
  const owner = isAdmin(user) ? {} : { ownerTeacherId: user.id };
  const [mocks, attempts] = await Promise.all([
    db.apMock.findMany({ where: { subjectId: { in: ids }, ...owner }, select: { id: true, subjectId: true, status: true } }),
    db.apAttempt.findMany({ where: { status: { not: "IN_PROGRESS" }, mock: { subjectId: { in: ids }, ...owner } }, select: { userId: true, status: true, score: true, maxScore: true, mock: { select: { subjectId: true } } } }),
  ]);
  return subjects.map(({ subject }) => {
    const theirs = attempts.filter((a) => a.mock.subjectId === subject.id);
    const marked = theirs.filter((a) => a.status === "MARKED");
    return {
      subjectId: subject.id,
      name: subject.name,
      mocks: mocks.filter((m) => m.subjectId === subject.id).length,
      published: mocks.filter((m) => m.subjectId === subject.id && m.status === "PUBLISHED").length,
      students: new Set(theirs.map((a) => a.userId)).size,
      waiting: theirs.length - marked.length,
      marked: marked.length,
      average: marked.length ? Math.round(marked.reduce((s, a) => s + (pct(a.score, a.maxScore) ?? 0), 0) / marked.length) : null,
    };
  });
}

/**
 * The teacher tries their own mock in the exam tool: every section and question as students see
 * them (no answer keys or rubrics), run in the browser and never saved.
 */
export async function mockForTeacherPreview(user: ApViewer, mockId: string) {
  const mock = await manageableMock(user, mockId);
  const questions = await db.apMockQuestion.findMany({ where: { mockId }, orderBy: [{ section: "asc" }, { order: "asc" }] });
  const images = await imageRefs([...questions.flatMap((q) => [q.imageId, q.stimulusImageId, ...parseChoiceImageIds(q.choiceImageIds, 6)]), mock.referenceImageId]);
  const sections = parseSections(mock.sections);
  return {
    title: mock.title,
    sections,
    calculator: mock.calculator,
    scratchNotes: mock.scratchNotes,
    breakMinutes: mock.breakMinutes,
    reference: mock.reference || mock.referenceImageId ? { text: mock.reference, image: (mock.referenceImageId && images.get(mock.referenceImageId)) || null } : null,
    questions: sections.map((_, i) =>
      questions
        .filter((q) => q.section === i)
        .map((q) => ({
          id: q.id,
          type: q.type,
          prompt: q.prompt,
          choices: parseChoices(q.choices),
          marks: q.marks,
          wordLimit: q.wordLimit,
          stimulus: q.stimulus,
          stimulusImage: (q.stimulusImageId && images.get(q.stimulusImageId)) || null,
          image: (q.imageId && images.get(q.imageId)) || null,
          choiceImages: choiceImagesOf(q, images),
        })),
    ),
  };
}
