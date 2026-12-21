"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getAuthContext } from "@/server/auth/context";
import { localizeMessage } from "@/lib/i18n-server";
import {
  ApCourseError,
  addStudentsById,
  addStudentsByEmail,
  createCourse,
  deleteCourse,
  removeStudent,
  renameCourse,
  type AddStudentsResult,
} from "@/server/services/ap-courses.service";

const COURSES = "/admin/ap/kurslar";

async function staff() {
  const user = await getAuthContext();
  if (!user) redirect(`/sign-in?next=${encodeURIComponent(COURSES)}`);
  return user;
}

const message = async (e: unknown) => localizeMessage(e instanceof ApCourseError ? e.message : "Something went wrong. Please try again.");

/** Runs a step and returns to a course page with a short message in the address (shown as a notice). */
async function back(path: string, step: () => Promise<unknown>, ok: string) {
  let error: string | null = null;
  try {
    await step();
  } catch (e) {
    error = await message(e);
  }
  revalidatePath(COURSES, "layout");
  redirect(`${path}?${error ? "hata" : "ok"}=${encodeURIComponent(error ?? (await localizeMessage(ok)))}`);
}

export async function createCourseAction(formData: FormData) {
  const user = await staff();
  let id: string;
  try {
    id = (await createCourse(user, { subjectId: String(formData.get("subjectId") ?? ""), name: String(formData.get("name") ?? "") })).id;
  } catch (e) {
    redirect(`${COURSES}?hata=${encodeURIComponent(await message(e))}`);
  }
  revalidatePath(COURSES, "layout");
  // Straight to the new course, ready to add its students.
  redirect(`${COURSES}/${id}?ok=${encodeURIComponent(await localizeMessage("Course created. Add its students below."))}`);
}

export async function renameCourseAction(courseId: string, formData: FormData) {
  const user = await staff();
  await back(`${COURSES}/${courseId}`, () => renameCourse(user, courseId, String(formData.get("name") ?? "")), "Saved.");
}

export async function deleteCourseAction(courseId: string) {
  const user = await staff();
  await back(COURSES, () => deleteCourse(user, courseId), "Course deleted. Its students keep their accounts and results.");
}

export async function removeStudentAction(courseId: string, studentId: string) {
  const user = await staff();
  await back(`${COURSES}/${courseId}`, () => removeStudent(user, courseId, studentId), "Student removed from the course.");
}

export async function addPickedStudentsAction(courseId: string, formData: FormData) {
  const user = await staff();
  const ids = formData.getAll("studentId").map(String).filter(Boolean);
  await back(`${COURSES}/${courseId}`, async () => {
    if (!ids.length) throw new ApCourseError("Tick at least one student.");
    await addStudentsById(user, courseId, ids);
  }, "Students added to the course.");
}

export type AddByEmailState = { results: AddStudentsResult; error: string | null };

/** "Add by email": the page shows, for each address, whether it was added or why not. */
export async function addStudentsByEmailAction(courseId: string, _prev: AddByEmailState, formData: FormData): Promise<AddByEmailState> {
  const user = await staff();
  try {
    const results = await addStudentsByEmail(user, courseId, String(formData.get("emails") ?? "").slice(0, 50_000));
    revalidatePath(`${COURSES}/${courseId}`);
    return { results, error: null };
  } catch (e) {
    return { results: [], error: await message(e) };
  }
}
