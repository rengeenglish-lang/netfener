"use server";
import { localizeMessage } from "@/lib/i18n-server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { AP_CATALOG, AP_HOME, titleFromFileName } from "@/lib/ap";
import { getAuthContext } from "@/server/auth/context";
import {
  ApError,
  addApExam,
  addQuestion,
  createMaterial,
  createMock,
  createMockFromCsv,
  deleteMaterial,
  deleteImage,
  deleteQuestion,
  finishSection,
  importQuestionsCsv,
  logRunnerEvent,
  logTabSwitch,
  examHeartbeat,
  reportViolation,
  reportPointer,
  type PointerInput,
  markMultipleChoice,
  markQuestion,
  removeApExam,
  setAccommodation,
  runnerState,
  saveAnswers,
  setMaterialFree,
  setMockStatus,
  startAttempt,
  startNextSection,
  submitAttempt,
  updateMock,
  updateQuestion,
  uploadImage,
  type AnswerInput,
  type QuestionInput,
  type RunnerState,
} from "@/server/services/ap.service";
import type { ApMockStatus } from "@/lib/generated/prisma/enums";

const message = (error: unknown) => (error instanceof ApError ? error.message : "Something went wrong. Please try again.");
const back = (path: string, key: "ok" | "hata", text: string) => `${path}${path.includes("?") ? "&" : "?"}${key}=${encodeURIComponent(text)}`;
const str = (f: FormData, k: string) => String(f.get(k) ?? "");

async function signedIn(next: string) {
  const user = await getAuthContext();
  if (!user) redirect(`/register?next=${encodeURIComponent(next)}`);
  return user;
}

// ---------------------------------------------------------------- students

/** AP "Ekle": no Netfener plan needed; the AP panel opens. */
export async function addApExamAction(subjectId: string) {
  const user = await signedIn(AP_CATALOG);
  let error: string | null = null;
  try {
    await addApExam(user, subjectId);
  } catch (e) {
    error = message(e);
  }
  if (error) redirect(back(AP_CATALOG, "hata", error));
  revalidatePath(AP_HOME);
  revalidatePath("/admin/ap");
  // Teachers and admins work in their AP area; students in their AP dashboard.
  redirect(user.role === "STUDENT" ? AP_HOME : "/admin/ap");
}

export async function removeApExamAction(subjectId: string) {
  const user = await signedIn(AP_HOME);
  await removeApExam(user, subjectId);
  revalidatePath(AP_HOME);
  revalidatePath("/admin/ap");
}

export async function startAttemptAction(mockId: string) {
  const user = await signedIn(`${AP_HOME}/deneme/${mockId}`);
  let id: string | null = null;
  let error: string | null = null;
  try {
    id = await startAttempt(user, mockId);
  } catch (e) {
    error = message(e);
  }
  if (error || !id) redirect(back(`${AP_HOME}/deneme/${mockId}`, "hata", error ?? "Could not start."));
  redirect(`/ap/sinav/${id}`);
}

type RunnerResult = { ok: true; state: RunnerState } | { ok: false; message: string };

async function runner(attemptId: string, step?: (user: NonNullable<Awaited<ReturnType<typeof getAuthContext>>>) => Promise<unknown>): Promise<RunnerResult> {
  const user = await getAuthContext();
  if (!user) return { ok: false, message: await localizeMessage("Your session has ended; please sign in again.")};
  try {
    if (step) await step(user);
    return { ok: true, state: await runnerState(user, attemptId) };
  } catch (e) {
    return { ok: false, message: await localizeMessage(message(e))};
  }
}

export async function apRunnerStateAction(attemptId: string) {
  return runner(attemptId);
}

/** Autosave from the exam screen (also the offline queue on reconnect). */
export async function apSaveAction(attemptId: string, answers: AnswerInput[]): Promise<{ ok: boolean; message?: string }> {
  const user = await getAuthContext();
  if (!user) return { ok: false, message: await localizeMessage("Your session has ended; please sign in again.")};
  try {
    await saveAnswers(user, attemptId, Array.isArray(answers) ? answers.slice(0, 200) : []);
    return { ok: true };
  } catch (e) {
    return { ok: false, message: await localizeMessage(message(e))};
  }
}

export async function apFinishSectionAction(attemptId: string, answers: AnswerInput[]) {
  return runner(attemptId, async (user) => {
    if (answers.length) await saveAnswers(user, attemptId, answers).catch(() => undefined);
    await finishSection(user, attemptId);
  });
}

export async function apStartNextSectionAction(attemptId: string) {
  return runner(attemptId, (user) => startNextSection(user, attemptId));
}

export async function apSubmitAction(attemptId: string, answers: AnswerInput[]) {
  return runner(attemptId, async (user) => {
    if (answers.length) await saveAnswers(user, attemptId, answers).catch(() => undefined);
    await submitAttempt(user, attemptId);
    revalidatePath(AP_HOME);
  });
}

export async function apLogAction(attemptId: string, kind: "unscheduled-break" | "resume" | "exit") {
  const user = await getAuthContext();
  if (user && ["unscheduled-break", "resume", "exit"].includes(kind)) await logRunnerEvent(user, attemptId, kind).catch(() => undefined);
}

export async function apTabAction(attemptId: string) {
  const user = await getAuthContext();
  if (user) await logTabSwitch(user, attemptId).catch(() => undefined);
}

/** Class exams: the exam screen's check-in (online, question on screen); returns the teacher's changes. */
export async function apHeartbeatAction(attemptId: string, currentQuestion: number) {
  const user = await getAuthContext();
  if (!user) return { status: "SIGNED_OUT", sectionEndsAt: null, classExam: null };
  try {
    const r = await examHeartbeat(user, attemptId, Number(currentQuestion));
    const state = r.status === "IN_PROGRESS" ? await runnerState(user, attemptId) : null;
    return { status: r.status, sectionEndsAt: state?.sectionEndsAt ?? null, classExam: r.classExam };
  } catch {
    return { status: "ERROR", sectionEndsAt: null, classExam: null };
  }
}

export async function apViolationAction(attemptId: string, kind: "fullscreen" | "blocked" | "focus") {
  const user = await getAuthContext();
  if (user && (kind === "fullscreen" || kind === "blocked" || kind === "focus")) await reportViolation(user, attemptId, kind).catch(() => undefined);
}

/** The pointer trail while the teacher watches this student (ignored otherwise). */
export async function apPointerAction(attemptId: string, input: PointerInput) {
  const user = await getAuthContext();
  if (!user) return { watched: false };
  return reportPointer(user, attemptId, input).catch(() => ({ watched: false }));
}

// ---------------------------------------------------------------- teachers and admins

const MOCKS = "/admin/ap";

function mockInput(f: FormData) {
  const titles = f.getAll("sectionTitle").map(String);
  const directions = f.getAll("sectionDirections").map(String);
  const minutes = f.getAll("sectionMinutes").map(String);
  return {
    subjectId: str(f, "subjectId"),
    title: str(f, "title"),
    description: str(f, "description"),
    sections: titles.map((title, i) => ({ title, directions: directions[i] ?? "", minutes: Number(minutes[i]) })),
    calculator: f.get("calculator") === "on",
    scratchNotes: f.get("scratchNotes") === "on",
    reference: str(f, "reference") || null,
    breakMinutes: f.get("breakMinutes") === null ? undefined : Number(f.get("breakMinutes")),
    referenceImageId: str(f, "referenceImageId") || null,
  };
}

export async function createMockAction(formData: FormData) {
  const user = await signedIn(MOCKS);
  let id: string | null = null;
  let error: string | null = null;
  try {
    id = (await createMock(user, mockInput(formData))).id;
  } catch (e) {
    error = message(e);
  }
  if (error || !id) redirect(back(`${MOCKS}/yeni`, "hata", error ?? "Could not save."));
  redirect(back(`${MOCKS}/${id}`, "ok", "Mock created. Now add the questions."));
}

/** Drop a CSV, get a draft mock: sections and questions all come from the file. */
export async function createMockFromCsvAction(formData: FormData) {
  const user = await signedIn(MOCKS);
  const file = formData.get("file");
  let id: string | null = null;
  let error: string | null = null;
  let added = 0;
  try {
    if (!(file instanceof File) || !file.size) throw new ApError("Choose a CSV file.");
    if (file.size > 1_000_000) throw new ApError("The file is larger than 1 MB.");
    const result = await createMockFromCsv(user, { subjectId: str(formData, "subjectId"), title: str(formData, "title").trim() || titleFromFileName(file.name) || "New mock", csv: await file.text() });
    if (result.errors.length) throw new ApError(result.errors.slice(0, 5).join(" "));
    id = result.mockId;
    added = result.added;
  } catch (e) {
    error = message(e);
  }
  if (error || !id) redirect(back(`${MOCKS}/yeni`, "hata", error ?? "Could not save."));
  revalidatePath(MOCKS);
  redirect(back(`${MOCKS}/${id}`, "ok", `Mock created with ${added} question(s). Check the section names and times under “Mock details and sections”, then try it and send it for approval.`));
}

/** Runs a teacher step and comes back to the mock page with a short message. */
async function onMock(mockId: string, okText: string, step: (user: NonNullable<Awaited<ReturnType<typeof getAuthContext>>>) => Promise<unknown>) {
  const user = await signedIn(`${MOCKS}/${mockId}`);
  let error: string | null = null;
  let text = okText;
  try {
    const result = await step(user);
    if (typeof result === "string") text = result;
  } catch (e) {
    error = message(e);
  }
  revalidatePath(`${MOCKS}/${mockId}`);
  redirect(back(`${MOCKS}/${mockId}`, error ? "hata" : "ok", error ?? text));
}

export async function updateMockAction(mockId: string, formData: FormData) {
  await onMock(mockId, "Saved.", (user) => updateMock(user, mockId, mockInput(formData)));
}

/** An admin sends a mock awaiting approval back to its teacher, with a reason they will see. */
export async function rejectMockAction(mockId: string, formData: FormData) {
  await onMock(mockId, "Sent back to the teacher.", (user) => setMockStatus(user, mockId, "DRAFT", str(formData, "reason")));
}

export async function setMockStatusAction(mockId: string, status: ApMockStatus) {
  const text: Record<ApMockStatus, string> = { DRAFT: "Moved back to draft.", REVIEW: "Sent for approval.", PUBLISHED: "Published.", ARCHIVED: "Archived." };
  await onMock(mockId, text[status], (user) => setMockStatus(user, mockId, status));
}

/** A picture sent with the question form (uploaded, pasted or dropped on the question): stored first. */
async function uploadedImage(user: Parameters<typeof uploadImage>[0], mockId: string, f: FormData, field: string) {
  const file = f.get(field);
  if (!(file instanceof File) || !file.size) return null;
  const image = await uploadImage(user, mockId, { bytes: new Uint8Array(await file.arrayBuffer()), alt: file.name.replace(/\.\w+$/, "").replace(/[-_]+/g, " ") });
  return image.id;
}

/** The question fields plus any pictures sent with them (a new upload replaces the chosen image). */
async function questionWithImages(user: Parameters<typeof uploadImage>[0], mockId: string, f: FormData): Promise<QuestionInput> {
  const input = questionInput(f);
  input.imageId = (await uploadedImage(user, mockId, f, "imageFile")) || input.imageId;
  input.stimulusImageId = (await uploadedImage(user, mockId, f, "stimulusImageFile")) || input.stimulusImageId;
  const choiceImageIds: (string | null)[] = [];
  for (let i = 0; i < (input.choices?.length ?? 0); i++) choiceImageIds.push((await uploadedImage(user, mockId, f, `choiceImageFile${i}`)) || str(f, `choiceImageId${i}`) || null);
  input.choiceImageIds = choiceImageIds;
  return input;
}

function questionInput(f: FormData): QuestionInput {
  return {
    section: Number(f.get("section")),
    type: str(f, "type") === "FRQ" ? "FRQ" : "MCQ",
    prompt: str(f, "prompt"),
    choices: f.getAll("choice").map(String),
    answerKey: str(f, "answerKey") || null,
    rubric: str(f, "rubric") || null,
    marks: Number(f.get("marks") || 1),
    wordLimit: f.get("wordLimit") ? Number(f.get("wordLimit")) : null,
    stimulus: str(f, "stimulus") || null,
    stimulusImageId: str(f, "stimulusImageId") || null,
    imageId: str(f, "imageId") || null,
  };
}

export async function addQuestionAction(mockId: string, formData: FormData) {
  await onMock(mockId, "Question added.", async (user) => addQuestion(user, mockId, await questionWithImages(user, mockId, formData)));
}

export async function updateQuestionAction(mockId: string, questionId: string, formData: FormData) {
  await onMock(mockId, "Question saved.", async (user) => updateQuestion(user, questionId, await questionWithImages(user, mockId, formData)));
}

export async function deleteQuestionAction(mockId: string, questionId: string) {
  await onMock(mockId, "Question deleted.", (user) => deleteQuestion(user, questionId));
}

export async function importCsvAction(mockId: string, formData: FormData) {
  const file = formData.get("file");
  const text = file instanceof File && file.size ? (file.size > 1_000_000 ? "" : await file.text()) : str(formData, "csv");
  await onMock(mockId, "", async (user) => {
    const { added, errors } = await importQuestionsCsv(user, mockId, text);
    if (errors.length) throw new ApError(errors.slice(0, 5).join(" "));
    return `${added} question(s) added.`;
  });
}

/** Several images at once; each is named after its file unless a description is given. */
export async function uploadImageAction(mockId: string, formData: FormData) {
  const files = formData.getAll("image").filter((f): f is File => f instanceof File && f.size > 0);
  await onMock(mockId, "", async (user) => {
    if (!files.length) await uploadImage(user, mockId, { bytes: new Uint8Array(), alt: "" });
    for (const file of files) await uploadImage(user, mockId, { bytes: new Uint8Array(await file.arrayBuffer()), alt: (files.length === 1 && str(formData, "alt")) || file.name.replace(/\.\w+$/, "").replace(/[-_]+/g, " ") });
    return files.length === 1 ? "Image uploaded." : `${files.length} images uploaded.`;
  });
}

export async function deleteImageAction(mockId: string, imageId: string) {
  await onMock(mockId, "Image deleted.", (user) => deleteImage(user, imageId));
}

/** "Değerlendir": marks the multiple-choice answers of all submitted attempts on this mock. */
export async function markMultipleChoiceAction(mockId: string) {
  await onMock(mockId, "", async (user) => {
    const { attempts, finished } = await markMultipleChoice(user, mockId);
    if (!attempts) return "There are no submitted attempts to mark.";
    return `Multiple-choice answers marked on ${attempts} attempt(s). ${finished} fully marked; written answers are waiting in the marking queue.`;
  });
}

export async function markQuestionAction(attemptId: string, questionId: string, formData: FormData) {
  const path = `${MOCKS}/degerlendirme/${attemptId}`;
  const user = await signedIn(path);
  let error: string | null = null;
  let done = false;
  try {
    done = await markQuestion(user, attemptId, questionId, Number(formData.get("score")), str(formData, "comment"));
  } catch (e) {
    error = message(e);
  }
  revalidatePath(path);
  redirect(back(path, error ? "hata" : "ok", error ?? (done ? "All questions marked; the student has been notified." : "Saved.")) + `#q-${questionId}`);
}

// ---------------------------------------------------------------- materials (admins)

const MATERIALS = "/admin/ap/materyaller";

export async function createMaterialAction(formData: FormData) {
  const user = await signedIn(MATERIALS);
  let error: string | null = null;
  try {
    await createMaterial(user, { subjectId: str(formData, "subjectId"), title: str(formData, "title"), description: str(formData, "description"), url: str(formData, "url"), isFree: formData.get("isFree") === "on", ownerTeacherId: str(formData, "ownerTeacherId") || null });
  } catch (e) {
    error = message(e);
  }
  revalidatePath(MATERIALS);
  redirect(back(MATERIALS, error ? "hata" : "ok", error ?? "Material added."));
}

export async function setMaterialFreeAction(materialId: string, isFree: boolean) {
  const user = await signedIn(MATERIALS);
  await setMaterialFree(user, materialId, isFree).catch(() => undefined);
  revalidatePath(MATERIALS);
}

export async function deleteMaterialAction(materialId: string) {
  const user = await signedIn(MATERIALS);
  await deleteMaterial(user, materialId).catch(() => undefined);
  revalidatePath(MATERIALS);
}

const ACCOMMODATIONS = "/admin/ap/accommodations";

export async function setAccommodationAction(formData: FormData) {
  const user = await signedIn(ACCOMMODATIONS);
  let error: string | null = null;
  try {
    await setAccommodation(user, { email: str(formData, "email"), extraTimePercent: Number(formData.get("extraTimePercent") ?? 0), textToSpeech: formData.get("textToSpeech") === "on" });
  } catch (e) {
    error = message(e);
  }
  revalidatePath(ACCOMMODATIONS);
  redirect(back(ACCOMMODATIONS, error ? "hata" : "ok", error ?? "Saved."));
}
