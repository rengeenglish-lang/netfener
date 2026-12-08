import "server-only";
import { db } from "@/server/db";
import { INTEREST_EXAMS, MAX_EXAM_INTERESTS, slugForCode, type InterestCode } from "@/lib/exam-interests";
import { decideExamAdd, type ExamAddDecision } from "@/lib/exam-picks";
import { getExamInterests, setExamInterests } from "@/server/services/exam-interests.service";
import { canHoldSeveralEsolLevels } from "@/server/services/esol.service";
import { subsiteHref } from "@/lib/exam-subsite";

type Viewer = { id: string; role: string };

/** How many exams the learner may follow: one, or all of them with the Family / Friends (or as staff). */
export async function examLimit(user: Viewer) {
  return (await canHoldSeveralEsolLevels(user)) ? INTEREST_EXAMS.length : MAX_EXAM_INTERESTS;
}

/** The learner's exams as card keys: their Sınavlarım codes, plus "ESOL" when an ESOL level is added. */
export async function myExamKeys(userId: string) {
  const [interests, esol] = await Promise.all([
    getExamInterests(userId),
    db.savedTest.findFirst({ where: { userId, ref: { startsWith: "cambridge:" } }, select: { id: true } }),
  ]);
  return [...interests.map((i) => i.code as string), ...(esol ? ["ESOL"] : [])];
}

/** "Ekle" on an exam card: adds the exam when allowed, or says which exam it would replace. */
export async function addExam(user: Viewer, code: InterestCode): Promise<ExamAddDecision> {
  const decision = decideExamAdd(await myExamKeys(user.id), code, await canHoldSeveralEsolLevels(user));
  if (decision.kind === "add") {
    const interests = await getExamInterests(user.id);
    await setExamInterests(user.id, [...interests, { code, examDate: null }], INTEREST_EXAMS.length);
  }
  return decision;
}

/** "Evet, değiştir": the learner's one exam becomes `code` (an ESOL level, if any, leaves Çocuk Alanı). */
export async function replaceExam(userId: string, code: InterestCode) {
  await db.savedTest.deleteMany({ where: { userId, ref: { startsWith: "cambridge:" } } });
  await setExamInterests(userId, [{ code, examDate: null }]);
}

/** The dashboard an added exam opens: its own exam subsite. */
export const examDashboardHref = (code: InterestCode) => subsiteHref(slugForCode(code));
