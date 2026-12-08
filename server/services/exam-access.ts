import "server-only";
import { cache } from "react";
import { getAuthContext } from "@/server/auth/context";
import { getExamInterests } from "@/server/services/exam-interests.service";
import { allowedExamSlugs, type InterestCode } from "@/lib/exam-interests";

/**
 * Which exams' study material the current viewer may open (null = everything). Cached per request
 * so several checks on one page cost one query.
 */
export const viewerExamAccess = cache(async () => {
  const user = await getAuthContext();
  if (!user || user.role !== "STUDENT") return { allowed: null, interests: [] as InterestCode[] };
  const interests = (await getExamInterests(user.id)).map((i) => i.code);
  return { allowed: allowedExamSlugs(interests), interests };
});

/**
 * Ücretsiz plan: the first topic of an exam is a free preview only for a signed-in learner who chose
 * that exam in Sınavlarım. (Plan holders and staff see every topic through KONU_ANLATIMI.)
 */
export async function canPreviewFirstTopic(userId: string | null | undefined, examSlug: string) {
  if (!userId) return false;
  const allowed = allowedExamSlugs((await getExamInterests(userId)).map((i) => i.code));
  return Boolean(allowed?.has(examSlug));
}
