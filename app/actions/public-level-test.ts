"use server";

import { headers } from "next/headers";
import { z } from "zod";
import { auth } from "@/auth";
import { getLocale } from "@/lib/i18n-server";
import { t } from "@/lib/i18n";
import {
  GENERAL_KEY,
  LevelTestError,
  emailLevelResult,
  gradeExamLevelTest,
  gradeGeneralEnglish,
  hashIp,
  type PublicResult,
} from "@/server/services/public-level-test.service";

async function visitor() {
  const h = await headers();
  const ip = (h.get("x-forwarded-for") ?? "").split(",")[0]?.trim() || h.get("x-real-ip") || null;
  const session = await auth().catch(() => null);
  return { ipHash: hashIp(ip), userId: session?.user?.id ?? null };
}

export type GradeResponse = { ok: true; result: PublicResult } | { ok: false; message: string };

/** Grades a free level test; no account needed. `answers` maps question id → original option index. */
export async function gradePublicLevelTestAction(testKey: string, shownIds: string[], answers: Record<string, number>): Promise<GradeResponse> {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const parsed = z
    .object({ testKey: z.string().max(60), shownIds: z.array(z.string().max(60)).max(120), answers: z.record(z.string().max(60), z.number().int().min(0).max(9)) })
    .safeParse({ testKey, shownIds, answers });
  if (!parsed.success) return { ok: false, message: L("Cevaplar okunamadı. Sayfayı yenileyip tekrar dene.", "We couldn't read your answers. Refresh the page and try again.") };
  const { ipHash, userId } = await visitor();
  try {
    const result =
      parsed.data.testKey === GENERAL_KEY
        ? await gradeGeneralEnglish({ answers: parsed.data.answers, locale, userId, ipHash })
        : await gradeExamLevelTest({
            slug: parsed.data.testKey,
            shownIds: parsed.data.shownIds,
            answers: Object.fromEntries(Object.entries(parsed.data.answers).map(([k, v]) => [k, String(v)])),
            locale,
            userId,
            ipHash,
          });
    return { ok: true, result };
  } catch (error) {
    if (error instanceof LevelTestError && error.message === "rate") return { ok: false, message: L("Kısa sürede çok fazla test gönderildi. Biraz sonra tekrar dene.", "Too many tests were sent in a short time. Try again a little later.") };
    console.error("[level-test] grading failed", error instanceof Error ? error.message : error);
    return { ok: false, message: L("Test şu anda değerlendirilemedi. Lütfen tekrar dene.", "The test couldn't be marked right now. Please try again.") };
  }
}

export type EmailResponse = { ok: boolean; message: string };

/** Sends the result to the visitor's address and keeps the address with the result. */
export async function emailLevelResultAction(resultId: string, email: string, marketingConsent: boolean): Promise<EmailResponse> {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const parsed = z
    .object({ resultId: z.string().min(1).max(60), email: z.string().trim().toLowerCase().max(254).email(), marketingConsent: z.boolean() })
    .safeParse({ resultId, email, marketingConsent });
  if (!parsed.success) return { ok: false, message: L("Geçerli bir e-posta adresi gir.", "Enter a valid email address.") };
  const { ipHash } = await visitor();
  try {
    const outcome = await emailLevelResult({ ...parsed.data, ipHash });
    switch (outcome) {
      case "sent":
        return { ok: true, message: L(`Sonucun ${parsed.data.email} adresine gönderildi.`, `Your result was sent to ${parsed.data.email}.`) };
      case "saved":
        return { ok: true, message: L("Adresini kaydettik; e-posta birkaç dakika içinde ulaşmazsa gereksiz klasörüne de bak.", "We saved your address; if the email doesn't arrive in a few minutes, check your spam folder too.") };
      case "rate":
        return { ok: false, message: L("Bu sonuç için çok fazla e-posta istendi. Biraz sonra tekrar dene.", "Too many emails were requested for this result. Try again later.") };
      default:
        return { ok: false, message: L("Bu sonuç artık gönderilemiyor. Testi yeniden çözebilirsin.", "This result can no longer be sent. You can take the test again.") };
    }
  } catch (error) {
    console.error("[level-test] email failed", error instanceof Error ? error.message : error);
    return { ok: false, message: L("E-posta şu anda gönderilemedi. Lütfen tekrar dene.", "The email couldn't be sent right now. Please try again.") };
  }
}
