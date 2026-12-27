import "server-only";
import { db } from "@/server/db";
import { isAdmin } from "@/lib/roles";
import { konuAnlatimHref } from "@/lib/konu-links";
import { LEXICON_LEVELS } from "@/lib/vocabulary/levels";
import { pathwayConfig } from "@/lib/coaching/exams";
import { addDays, dayKey, dayKeyToDate, isoWeekday, weekStartOf } from "@/lib/coaching/time";
import type { StudyTaskKind } from "@/lib/generated/prisma/enums";
import { getActiveGoal } from "@/server/services/diagnostic-goals.service";
import { buildCatalog } from "@/server/services/coaching/catalog.service";
import { getCoachingProfile } from "@/server/services/coaching/profile.service";
import { notify } from "@/server/services/notifications.service";

/**
 * Teacher plans ("Öğretmen planı"): after a live or group lesson the teacher picks Netfener content
 * for one student's chosen exam. The plan becomes the student's Koçluk tasks. A student works on one
 * plan at a time: a newer plan waits until the student has ticked every task or pressed "Planı
 * tamamladım". Students who have had a teacher plan no longer get the automatic weekly plan.
 */

export const STUDENT_PLAN_HREF = "/dashboard/ogretmen-plani";
export const TEACHER_PLANS_HREF = "/admin/ogretmen-planlari";
const DEFAULT_TZ = "Europe/Istanbul";
const DEFAULT_DAILY_MINUTES = 45;
const MAX_ITEMS = 20;
/** How far back a teacher can still prescribe after a lesson. */
const LESSON_LOOKBACK_DAYS = 60;

export type PrescriptionItem = { key: string; kind: StudyTaskKind; title: string; detail?: string | null; href?: string | null; refType?: string | null; refId?: string | null; minutes: number };
export type PrescriptionGroup = { label: string; items: PrescriptionItem[] };
type Staff = { id: string; role: string };

/** Any teacher plan ever (other than a cancelled one) switches the automatic weekly plan off. */
export async function isTeacherLed(userId: string) {
  return (await db.teacherPrescription.count({ where: { studentId: userId, status: { not: "CANCELLED" } } })) > 0;
}

// ---------- what a teacher can prescribe ----------

/**
 * The content a teacher can pick for this student, for the exam the student chose: from their
 * Koçluk profile when they have one (the same lessons, practice and mocks the auto planner uses),
 * otherwise from their site-wide exam goal. Kelime Motoru levels and İngilizce pratik are always
 * offered.
 */
export async function prescriptionOptions(studentId: string): Promise<{ subject: string | null; groups: PrescriptionGroup[] }> {
  const groups: PrescriptionGroup[] = [];
  let subject: string | null = null;
  const profile = await getCoachingProfile(studentId);
  if (profile) {
    const catalog = await buildCatalog(profile, { id: studentId, role: "STUDENT" });
    subject = pathwayConfig(profile.pathway)?.name ?? null;
    const fromCatalog = (a: (typeof catalog.activities)[number]): PrescriptionItem => ({ key: `${a.kind}:${a.refType ?? "-"}:${a.refId ?? a.taskTypeKey}`, kind: a.kind as StudyTaskKind, title: a.title, detail: a.detail ?? null, href: a.href ?? null, refType: a.refType ?? null, refId: a.refId ?? null, minutes: a.minutes });
    const learn = catalog.activities.filter((a) => a.mode === "learn").map(fromCatalog);
    const practice = catalog.activities.filter((a) => a.mode === "practice").map(fromCatalog);
    if (learn.length) groups.push({ label: "Konu anlatımı", items: learn });
    if (practice.length) groups.push({ label: "Pratik", items: practice });
    const exams = [catalog.mock, catalog.timedPractice].filter((a): a is NonNullable<typeof a> => Boolean(a)).map(fromCatalog);
    if (exams.length) groups.push({ label: "Deneme ve süreli pratik", items: exams });
  } else {
    const goal = await getActiveGoal(studentId);
    if (goal) {
      subject = goal.examType.name;
      const topics = await db.examTopic.findMany({ where: { examTypeId: goal.examTypeId }, orderBy: { displayOrder: "asc" }, select: { id: true, slug: true, name: true } });
      if (topics.length) groups.push({ label: "Konu anlatımı", items: topics.map((topic) => ({ key: `LESSON:EXAM_TOPIC:${topic.id}`, kind: "LESSON", title: `Konu anlatımı: ${topic.name}`, href: konuAnlatimHref(goal.examType.slug, topic.slug), refType: "EXAM_TOPIC", refId: topic.id, minutes: 25 })) });
      groups.push({ label: "Deneme ve süreli pratik", items: [{ key: "MOCK:-:mock", kind: "MOCK", title: `Deneme sınavı: ${goal.examType.name}`, href: "/dashboard/mock-exam", minutes: 60 }, { key: "TIMED_PRACTICE:DIAGNOSTIC_TOPIC:KARMA", kind: "TIMED_PRACTICE", title: "Süreli pratik: Karma", detail: "Karma sorular — sınavdaki gibi süre tutarak çöz.", refType: "DIAGNOSTIC_TOPIC", refId: "KARMA", minutes: 20 }] });
    }
  }
  groups.push({
    label: "Kelime Motoru",
    items: LEXICON_LEVELS.map((level) => ({ key: `VOCAB:LEXICON:${level.code}`, kind: "VOCAB_REVIEW", title: `Kelime Motoru ${level.code}: bir set çalış ve set testini çöz`, detail: level.blurb, href: `/dashboard/kelime-motoru/${level.code.toLowerCase()}`, refType: "LEXICON_LEVEL", refId: level.code, minutes: 20 })),
  });
  groups.push({ label: "İngilizce pratik", items: [{ key: "CUSTOM:PRACTICE_STUDIO:home", kind: "CUSTOM", title: "İngilizce pratik: hikâye, dil bilgisi, kelime ve konuşma", href: "/ingilizce-pratik", refType: "PRACTICE_STUDIO", refId: "home", minutes: 20 }] });
  return { subject, groups };
}

// ---------- the teacher's lessons ----------

/** Lessons that already started (last 60 days): the teacher's own, or every lesson for an admin, with their students. */
export async function teacherLessons(staff: Staff, now = new Date()) {
  const sessions = await db.liveSession.findMany({
    where: { cancelled: false, startsAt: { lte: now, gte: new Date(now.getTime() - LESSON_LOOKBACK_DAYS * 86_400_000) }, ...(isAdmin(staff.role) ? {} : { instructorId: staff.id }) },
    orderBy: { startsAt: "desc" },
    take: 60,
    select: {
      id: true, title: true, startsAt: true,
      instructor: { select: { name: true } },
      bookings: { where: { status: "ACTIVE" }, select: { student: { select: { id: true, name: true } } } },
      cohort: { select: { enrollments: { where: { status: "CONFIRMED" }, select: { student: { select: { id: true, name: true } } } } } },
      prescriptions: { where: { status: { not: "CANCELLED" } }, select: { studentId: true, status: true } },
    },
  });
  return sessions.map((session) => {
    const students = new Map<string, string>();
    for (const b of session.bookings) students.set(b.student.id, b.student.name);
    for (const e of session.cohort?.enrollments ?? []) students.set(e.student.id, e.student.name);
    return {
      id: session.id,
      title: session.title,
      startsAt: session.startsAt,
      instructor: session.instructor?.name ?? null,
      students: [...students].map(([id, name]) => ({ id, name, prescribed: session.prescriptions.find((p) => p.studentId === id)?.status ?? null })),
    };
  });
}

/** A teacher may prescribe to a student of one of their own lessons that has started; an admin to a student of any lesson. */
export async function lessonForPrescription(staff: Staff, sessionId: string, studentId: string, now = new Date()) {
  const session = await db.liveSession.findFirst({
    where: { id: sessionId, cancelled: false, startsAt: { lte: now }, ...(isAdmin(staff.role) ? {} : { instructorId: staff.id }) },
    select: { id: true, title: true, startsAt: true, cohortId: true },
  });
  if (!session) return null;
  const [booking, cohort, student] = await Promise.all([
    db.groupLessonEnrollment.findFirst({ where: { slotId: sessionId, studentId, status: "ACTIVE" }, select: { id: true } }),
    session.cohortId ? db.cohortEnrollment.findFirst({ where: { cohortId: session.cohortId, studentId, status: "CONFIRMED" }, select: { id: true } }) : null,
    db.user.findUnique({ where: { id: studentId }, select: { id: true, name: true, isActive: true } }),
  ]);
  if ((!booking && !cohort) || !student?.isActive) return null;
  return { session, student };
}

// ---------- giving a plan ----------

export async function createPrescription(staff: Staff, input: { sessionId: string; studentId: string; itemKeys: string[]; note?: string | null }) {
  const lesson = await lessonForPrescription(staff, input.sessionId, input.studentId);
  if (!lesson) return { ok: false as const, error: "NOT_ALLOWED" as const };
  // Items are rebuilt on the server from the picked keys, never taken from the browser.
  const { groups } = await prescriptionOptions(input.studentId);
  const all = new Map(groups.flatMap((g) => g.items).map((item) => [item.key, item]));
  const items = [...new Set(input.itemKeys)].map((key) => all.get(key)).filter((item): item is PrescriptionItem => Boolean(item)).slice(0, MAX_ITEMS);
  if (!items.length) return { ok: false as const, error: "NO_ITEMS" as const };
  const note = input.note?.trim().slice(0, 1000) || null;
  const prescription = await db.teacherPrescription.create({ data: { studentId: input.studentId, teacherId: staff.id, liveSessionId: input.sessionId, note, items, status: "QUEUED" } });
  await settlePrescriptions(input.studentId);
  const fresh = await db.teacherPrescription.findUniqueOrThrow({ where: { id: prescription.id }, select: { status: true } });
  return { ok: true as const, queued: fresh.status === "QUEUED" };
}

/** Puts a plan's items on the student's study days from today on, within their daily minutes. */
async function activate(prescriptionId: string, now: Date) {
  const claimed = await db.teacherPrescription.updateMany({ where: { id: prescriptionId, status: "QUEUED" }, data: { status: "ACTIVE", activatedAt: now } });
  if (!claimed.count) return false;
  const prescription = await db.teacherPrescription.findUniqueOrThrow({ where: { id: prescriptionId }, include: { teacher: { select: { name: true } } } });
  const items = (prescription.items as PrescriptionItem[]) ?? [];
  const profile = await getCoachingProfile(prescription.studentId);
  const tz = profile?.timezone ?? DEFAULT_TZ;
  const studyDays = profile?.studyDays.length ? profile.studyDays : [1, 2, 3, 4, 5, 6, 7];
  const budget = profile?.dailyMinutes ?? DEFAULT_DAILY_MINUTES;
  const today = dayKey(now, tz);

  let day = today;
  while (!studyDays.includes(isoWeekday(day))) day = addDays(day, 1);
  let used = 0;
  let position = 0;
  const placed: { item: PrescriptionItem; date: string; position: number }[] = [];
  for (const item of items) {
    if (used > 0 && used + item.minutes > budget) {
      do day = addDays(day, 1);
      while (!studyDays.includes(isoWeekday(day)));
      used = 0;
      position = 0;
    }
    placed.push({ item, date: day, position: position++ });
    used += item.minutes;
  }

  await db.$transaction(async (tx) => {
    // The teacher's plan replaces the automatic plan's untouched tasks from today on.
    await tx.studyTask.deleteMany({ where: { userId: prescription.studentId, prescriptionId: null, status: "PLANNED", editedByStudent: false, kind: { not: "CUSTOM" }, date: { gte: dayKeyToDate(today) } } });
    const weekIds = new Map<string, string>();
    for (const p of placed) {
      const weekStart = weekStartOf(p.date);
      if (!weekIds.has(weekStart)) {
        const week = await tx.studyPlanWeek.upsert({
          where: { userId_weekStart: { userId: prescription.studentId, weekStart: dayKeyToDate(weekStart) } },
          update: {},
          create: { userId: prescription.studentId, weekStart: dayKeyToDate(weekStart), basis: { generated: false, teacher: true } },
        });
        weekIds.set(weekStart, week.id);
      }
    }
    await tx.studyTask.createMany({
      data: placed.map((p) => ({
        weekId: weekIds.get(weekStartOf(p.date))!,
        userId: prescription.studentId,
        prescriptionId: prescription.id,
        date: dayKeyToDate(p.date),
        position: 100 + p.position,
        kind: p.item.kind,
        title: p.item.title,
        detail: p.item.detail ?? null,
        href: p.item.href ?? null,
        refType: p.item.refType ?? null,
        refId: p.item.refId ?? null,
        isGap: false,
        minutes: p.item.minutes,
        busyMinutes: null,
      })),
    });
  });

  const teacher = prescription.teacher.name.split(/\s+/)[0] || prescription.teacher.name;
  await notify(prescription.studentId, {
    category: "COACHING",
    key: `prescription:${prescription.id}`,
    title: `${teacher} sana yeni bir çalışma planı verdi 📚`,
    body: `${items.length} görev Koçluk planına eklendi.${prescription.note ? ` Öğretmeninin notu: ${prescription.note.slice(0, 140)}` : ""}`,
    href: STUDENT_PLAN_HREF,
    en: { title: `${teacher} gave you a new study plan 📚`, body: `${items.length} tasks were added to your Koçluk plan.${prescription.note ? ` Your teacher's note: ${prescription.note.slice(0, 140)}` : ""}` },
  });
  return true;
}

/**
 * Keeps one plan active: closes the active plan once every task is ticked, then starts the oldest
 * waiting plan. Safe to call often (page loads, after a tick, the cron).
 */
export async function settlePrescriptions(studentId: string, now = new Date()) {
  const active = await db.teacherPrescription.findFirst({ where: { studentId, status: "ACTIVE" }, include: { tasks: { select: { status: true } }, student: { select: { name: true } } } });
  if (active) {
    const done = active.tasks.length > 0 && active.tasks.every((task) => task.status === "DONE");
    if (!done) return;
    const closed = await db.teacherPrescription.updateMany({ where: { id: active.id, status: "ACTIVE" }, data: { status: "COMPLETED", completedAt: now } });
    if (closed.count) {
      await notify(active.teacherId, {
        category: "COACHING",
        title: `${active.student.name} çalışma planını tamamladı ✅`,
        body: "Bir sonraki dersten sonra yeni bir plan verebilirsin.",
        href: TEACHER_PLANS_HREF,
        en: { title: `${active.student.name} completed their study plan ✅`, body: "You can give a new plan after the next lesson." },
      });
    }
  }
  const next = await db.teacherPrescription.findFirst({ where: { studentId, status: "QUEUED" }, orderBy: { createdAt: "asc" }, select: { id: true } });
  if (next) await activate(next.id, now);
}

/** "Planı tamamladım": ticks what is left of the student's active plan and moves on. */
export async function finishPrescription(studentId: string, prescriptionId: string, now = new Date()) {
  const plan = await db.teacherPrescription.findFirst({ where: { id: prescriptionId, studentId, status: "ACTIVE" }, select: { id: true } });
  if (!plan) return false;
  await db.studyTask.updateMany({ where: { prescriptionId: plan.id, status: { not: "DONE" } }, data: { status: "DONE", completion: "SELF", completedAt: now } });
  await settlePrescriptions(studentId, now);
  return true;
}

/** The student's plan page: the active plan with its tasks, how many wait, and recent finished ones. */
export async function studentPrescriptions(studentId: string) {
  const [active, queued, completed] = await Promise.all([
    db.teacherPrescription.findFirst({
      where: { studentId, status: "ACTIVE" },
      include: { teacher: { select: { name: true } }, liveSession: { select: { title: true, startsAt: true } }, tasks: { orderBy: [{ date: "asc" }, { position: "asc" }] } },
    }),
    db.teacherPrescription.count({ where: { studentId, status: "QUEUED" } }),
    db.teacherPrescription.findMany({ where: { studentId, status: "COMPLETED" }, orderBy: { completedAt: "desc" }, take: 5, include: { teacher: { select: { name: true } }, _count: { select: { tasks: true } } } }),
  ]);
  return { active, queued, completed };
}

/** For the teacher's form: the student's current plan state. */
export async function studentPlanState(studentId: string) {
  const [active, queued] = await Promise.all([
    db.teacherPrescription.findFirst({ where: { studentId, status: "ACTIVE" }, include: { tasks: { select: { status: true } }, teacher: { select: { name: true } } } }),
    db.teacherPrescription.count({ where: { studentId, status: "QUEUED" } }),
  ]);
  return { active: active ? { teacher: active.teacher.name, done: active.tasks.filter((t) => t.status === "DONE").length, total: active.tasks.length, activatedAt: active.activatedAt } : null, queued };
}
