"use server";
import { localizeMessage } from "@/lib/i18n-server";

import { revalidatePath } from "next/cache";
import { getAuthContext } from "@/server/auth/context";
import { setExamInterests } from "@/server/services/exam-interests.service";
import { INTEREST_EXAMS } from "@/lib/exam-interests";
import { examLimit } from "@/server/services/exam-picks.service";
import { hasChosenPlan } from "@/server/services/plan-choice.service";

export type ExamInterestsState = { status: "idle" | "success" | "error"; message?: string };

export async function saveExamInterestsAction(_prev: ExamInterestsState, formData: FormData): Promise<ExamInterestsState> {
  const user = await getAuthContext();
  if (!user) return { status: "error", message: await localizeMessage("Oturum açman gerekiyor.")};
  const picked = INTEREST_EXAMS.filter((e) => formData.get(`exam-${e.code}`) === "on").map((e) => ({
    code: e.code,
    examDate: String(formData.get(`date-${e.code}`) ?? "") || null,
  }));
  if (!picked.length) return { status: "error", message: await localizeMessage("En az bir sınav seç.")};
  if (!(await hasChosenPlan(user))) return { status: "error", message: await localizeMessage("Sınav eklemek için önce Planlar sayfasından bir plan seç (Ücretsiz plan da olur).")};
  try {
    await setExamInterests(user.id, picked, await examLimit(user));
  } catch (e) {
    return { status: "error", message: await localizeMessage(e instanceof Error ? e.message : "Kaydedilemedi.")};
  }
  // The countdown bar sits in the root layout, so every page needs the new choice.
  revalidatePath("/", "layout");
  return { status: "success", message: await localizeMessage("Sınavların kaydedildi. Geri sayım ve içerikler buna göre güncellendi.")};
}
