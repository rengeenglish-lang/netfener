"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getAuthContext } from "@/server/auth/context";
import { localizeMessage } from "@/lib/i18n-server";
import {
  ClassExamError,
  addTime,
  announce,
  createAssignment,
  deleteAssignment,
  endLive,
  lobbyFor,
  monitor,
  setCourseMeetingUrl,
  startClassExam,
  startLive,
  stopStudent,
  alertStudent,
  watchStudent,
  type MonitorView,
  type WatchView,
} from "@/server/services/ap-class-exams.service";

const COURSES = "/admin/ap/kurslar";

async function signedIn(next: string) {
  const user = await getAuthContext();
  if (!user) redirect(`/sign-in?next=${encodeURIComponent(next)}`);
  return user;
}

const message = async (e: unknown) => localizeMessage(e instanceof ClassExamError ? e.message : "Something went wrong. Please try again.");
const iso = (v: FormDataEntryValue | null) => (v ? new Date(String(v)) : null);

/** "Give this class an exam": live, or self-paced with a deadline. */
export async function createAssignmentAction(courseId: string, formData: FormData) {
  const user = await signedIn(`${COURSES}/${courseId}`);
  let id = "";
  try {
    const mode = formData.get("mode") === "LIVE" ? "LIVE" : "SELF_PACED";
    id = (
      await createAssignment(user, courseId, {
        mockId: String(formData.get("mockId") ?? ""),
        mode,
        opensAt: iso(formData.get("opensAtIso")),
        dueAt: iso(formData.get("dueAtIso")),
        meetingUrl: String(formData.get("meetingUrl") ?? ""),
        classOnly: formData.get("classOnly") === "on",
      })
    ).id;
  } catch (e) {
    redirect(`${COURSES}/${courseId}?hata=${encodeURIComponent(await message(e))}#class-exams`);
  }
  revalidatePath(`${COURSES}/${courseId}`);
  redirect(`${COURSES}/${courseId}/sinav/${id}`);
}

export async function deleteAssignmentAction(courseId: string, assignmentId: string) {
  const user = await signedIn(`${COURSES}/${courseId}`);
  let error: string | null = null;
  try {
    await deleteAssignment(user, assignmentId);
  } catch (e) {
    error = await message(e);
  }
  revalidatePath(`${COURSES}/${courseId}`);
  redirect(`${COURSES}/${courseId}?${error ? `hata=${encodeURIComponent(error)}` : `ok=${encodeURIComponent(await localizeMessage("Class exam removed. Attempts already taken are kept."))}`}#class-exams`);
}

/** The class's video call link (students only get a "Join exam room" button). */
export async function setCourseMeetingAction(courseId: string, formData: FormData) {
  const user = await signedIn(`${COURSES}/${courseId}`);
  let error: string | null = null;
  try {
    await setCourseMeetingUrl(user, courseId, String(formData.get("meetingUrl") ?? ""));
  } catch (e) {
    error = await message(e);
  }
  revalidatePath(`${COURSES}/${courseId}`);
  redirect(`${COURSES}/${courseId}?${error ? `hata=${encodeURIComponent(error)}` : `ok=${encodeURIComponent(await localizeMessage("Saved."))}`}#class-exams`);
}

export type LiveResult = { ok: true; view: MonitorView; note?: string } | { ok: false; message: string };

/** The live monitor polls this every few seconds; each control returns the fresh view. */
async function live(assignmentId: string, step?: (user: NonNullable<Awaited<ReturnType<typeof getAuthContext>>>) => Promise<string | void>): Promise<LiveResult> {
  const user = await getAuthContext();
  if (!user) return { ok: false, message: await localizeMessage("Your session has ended; please sign in again.") };
  try {
    const note = step ? await step(user) : undefined;
    return { ok: true, view: await monitor(user, assignmentId), note: note ? await localizeMessage(note) : undefined };
  } catch (e) {
    return { ok: false, message: await message(e) };
  }
}

export async function monitorAction(assignmentId: string) {
  return live(assignmentId);
}
export async function startLiveAction(assignmentId: string) {
  return live(assignmentId, async (u) => {
    await startLive(u, assignmentId);
    return "The exam has started: students can begin now.";
  });
}
export async function endLiveAction(assignmentId: string) {
  return live(assignmentId, async (u) => {
    await endLive(u, assignmentId);
    return "The exam has ended for everyone; running exams were submitted.";
  });
}
export async function addTimeAction(assignmentId: string, minutes: number, studentId?: string) {
  return live(assignmentId, async (u) => {
    const n = await addTime(u, assignmentId, Number(minutes), studentId || undefined);
    return n ? `Added ${minutes} minutes for ${n} student(s).` : "No exam is running to add time to.";
  });
}
export async function announceAction(assignmentId: string, text: string) {
  return live(assignmentId, async (u) => {
    await announce(u, assignmentId, String(text ?? ""));
    return text?.trim() ? "Message shown on every student's screen." : "Message cleared.";
  });
}
export async function stopStudentAction(assignmentId: string, studentId: string) {
  return live(assignmentId, async (u) => {
    await stopStudent(u, assignmentId, studentId);
    return "That student's exam was submitted.";
  });
}

/** The close-up of one student; the panel calls this every second while open. */
export async function watchStudentAction(assignmentId: string, studentId: string): Promise<{ ok: true; view: WatchView } | { ok: false; message: string }> {
  const user = await getAuthContext();
  if (!user) return { ok: false, message: await localizeMessage("Your session has ended; please sign in again.") };
  try {
    return { ok: true, view: await watchStudent(user, assignmentId, studentId) };
  } catch (e) {
    return { ok: false, message: await message(e) };
  }
}

export async function alertStudentAction(assignmentId: string, studentId: string, text: string) {
  return live(assignmentId, async (u) => {
    await alertStudent(u, assignmentId, studentId, String(text ?? ""));
    return "Warning shown on the student's screen.";
  });
}

// ------------------------------------------------------------------ students

/** The lobby polls this to know when the teacher starts the exam. */
export async function lobbyStateAction(assignmentId: string) {
  const user = await getAuthContext();
  if (!user) return null;
  const lobby = await lobbyFor(user, assignmentId).catch(() => null);
  return lobby ? { state: lobby.state, attempt: lobby.attempt } : null;
}

export async function startClassExamAction(assignmentId: string) {
  const user = await signedIn(`/dashboard/ap/sinif/${assignmentId}`);
  let attemptId: string;
  try {
    attemptId = await startClassExam(user, assignmentId);
  } catch (e) {
    redirect(`/dashboard/ap/sinif/${assignmentId}?hata=${encodeURIComponent(await message(e))}`);
  }
  redirect(`/ap/sinav/${attemptId}`);
}
