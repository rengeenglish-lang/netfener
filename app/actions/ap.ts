"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { AP_CATALOG, AP_HOME } from "@/lib/ap";
import { getAuthContext } from "@/server/auth/context";
import {
  ApError,
  addApExam,
  addQuestion,
  createMaterial,
  createMock,
  deleteMaterial,
  deleteQuestion,
  finishSection,
  importQuestionsCsv,
  logTabSwitch,
  markMultipleChoice,
  markQuestion,
  removeApExam,
  runnerState,
  saveAnswers,
  setMaterialFree,
  setMockStatus,
  startAttempt,
  startNextSection,
  submitAttempt,
  updateMock,
  updateQuestion,
  type AnswerInput,
  type QuestionInput,
  type RunnerState,
} from "@/server/services/ap.service";
import type { ApMockStatus } from "@/lib/generated/prisma/enums";

const message = (error: unknown) => (error instanceof ApError ? error.message : "Bir sorun oldu, tekrar dene.");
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
  redirect(AP_HOME);
}

export async function removeApExamAction(subjectId: string) {
  const user = await signedIn(AP_HOME);
  await removeApExam(user, subjectId);
  revalidatePath(AP_HOME);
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
  if (error || !id) redirect(back(`${AP_HOME}/deneme/${mockId}`, "hata", error ?? "Başlatılamadı."));
  redirect(`/ap/sinav/${id}`);
}

type RunnerResult = { ok: true; state: RunnerState } | { ok: false; message: string };

async function runner(attemptId: string, step?: (user: NonNullable<Awaited<ReturnType<typeof getAuthContext>>>) => Promise<unknown>): Promise<RunnerResult> {
  const user = await getAuthContext();
  if (!user) return { ok: false, message: "Oturumun kapanmış; tekrar giriş yap." };
  try {
    if (step) await step(user);
    return { ok: true, state: await runnerState(user, attemptId) };
  } catch (e) {
    return { ok: false, message: message(e) };
  }
}

export async function apRunnerStateAction(attemptId: string) {
  return runner(attemptId);
}

/** Autosave from the exam screen (also the offline queue on reconnect). */
export async function apSaveAction(attemptId: string, answers: AnswerInput[]): Promise<{ ok: boolean; message?: string }> {
  const user = await getAuthContext();
  if (!user) return { ok: false, message: "Oturumun kapanmış; tekrar giriş yap." };
  try {
    await saveAnswers(user, attemptId, Array.isArray(answers) ? answers.slice(0, 200) : []);
    return { ok: true };
  } catch (e) {
    return { ok: false, message: message(e) };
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

export async function apTabAction(attemptId: string) {
  const user = await getAuthContext();
  if (user) await logTabSwitch(user, attemptId).catch(() => undefined);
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
  if (error || !id) redirect(back(`${MOCKS}/yeni`, "hata", error ?? "Kaydedilemedi."));
  redirect(back(`${MOCKS}/${id}`, "ok", "Deneme oluşturuldu. Şimdi soruları ekle."));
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
  await onMock(mockId, "Kaydedildi.", (user) => updateMock(user, mockId, mockInput(formData)));
}

export async function setMockStatusAction(mockId: string, status: ApMockStatus) {
  const text: Record<ApMockStatus, string> = { DRAFT: "Taslağa alındı.", REVIEW: "Onaya gönderildi.", PUBLISHED: "Yayınlandı.", ARCHIVED: "Arşivlendi." };
  await onMock(mockId, text[status], (user) => setMockStatus(user, mockId, status));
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
  };
}

export async function addQuestionAction(mockId: string, formData: FormData) {
  await onMock(mockId, "Soru eklendi.", (user) => addQuestion(user, mockId, questionInput(formData)));
}

export async function updateQuestionAction(mockId: string, questionId: string, formData: FormData) {
  await onMock(mockId, "Soru kaydedildi.", (user) => updateQuestion(user, questionId, questionInput(formData)));
}

export async function deleteQuestionAction(mockId: string, questionId: string) {
  await onMock(mockId, "Soru silindi.", (user) => deleteQuestion(user, questionId));
}

export async function importCsvAction(mockId: string, formData: FormData) {
  const file = formData.get("file");
  const text = file instanceof File && file.size ? (file.size > 1_000_000 ? "" : await file.text()) : str(formData, "csv");
  await onMock(mockId, "", async (user) => {
    const { added, errors } = await importQuestionsCsv(user, mockId, text);
    if (errors.length) throw new ApError(errors.slice(0, 5).join(" "));
    return `${added} soru eklendi.`;
  });
}

/** "Değerlendir": marks the multiple-choice answers of all submitted attempts on this mock. */
export async function markMultipleChoiceAction(mockId: string) {
  await onMock(mockId, "", async (user) => {
    const { attempts, finished } = await markMultipleChoice(user, mockId);
    if (!attempts) return "Değerlendirilecek teslim edilmiş deneme yok.";
    return `${attempts} denemenin çoktan seçmeli soruları puanlandı. ${finished} deneme tamamlandı; yazılı cevaplar değerlendirme sırasında.`;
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
  redirect(back(path, error ? "hata" : "ok", error ?? (done ? "Tüm sorular değerlendirildi; öğrenciye bildirildi." : "Kaydedildi.")) + `#q-${questionId}`);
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
  redirect(back(MATERIALS, error ? "hata" : "ok", error ?? "Materyal eklendi."));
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
