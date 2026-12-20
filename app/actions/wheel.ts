"use server";
import { localizeMessage } from "@/lib/i18n-server";

import { headers } from "next/headers";
import { z } from "zod";
import { enterWheel, wheelEligibility, WheelError } from "@/server/services/wheel.service";
import { getAuthContext } from "@/server/auth/context";
import { getWheelEnabled } from "@/server/services/settings.service";
import { getLocale } from "@/lib/i18n-server";
import { t, type Locale } from "@/lib/i18n";

const schemaFor = (locale: Locale) => z.object({
  email: z.string().trim().toLowerCase().max(254).email(t(locale, "Geçerli bir e-posta adresi gir.", "Enter a valid email address.")),
  consent: z.literal(true, { message: t(locale, "Devam etmek için kutucuğu işaretlemelisin.", "Tick the box to continue.") }),
});

export type WheelResult = { status: "success"; prizeIndex: number } | { status: "error"; message: string };

async function requestIp() {
  const h = await headers();
  return (h.get("x-forwarded-for") ?? "").split(",")[0]?.trim() || null;
}

export async function wheelStatusAction(): Promise<boolean> {
  return getWheelEnabled();
}

export type WheelAccess = { enabled: boolean; signedIn: boolean; email: string | null; canSpin: boolean; message: string | null };

/** For the wheel's popup and the "Spin the wheel" button: may this visitor spin now, and why not. */
export async function wheelAccessAction(): Promise<WheelAccess> {
  const locale = await getLocale();
  const [enabled, user] = await Promise.all([getWheelEnabled(), getAuthContext()]);
  if (!user) return { enabled, signedIn: false, email: null, canSpin: enabled, message: null };
  const verdict = await wheelEligibility(user.id);
  if (verdict.ok) return { enabled, signedIn: true, email: user.email, canSpin: enabled, message: null };
  const date = verdict.reason === "wheel-plan" ? verdict.from.toLocaleDateString(locale === "en" ? "en-GB" : "tr-TR", { timeZone: "Europe/Istanbul", day: "numeric", month: "long", year: "numeric" }) : "";
  const message = verdict.reason === "unused-code"
    ? t(locale, `Kullanmadığın bir çark ödülün var (${verdict.code}). Önce onu kullan.`, `You have an unused wheel prize (${verdict.code}). Use it first.`)
    : t(locale, `Planın çarktan geldi. Çarkı ${date} tarihinden itibaren yeniden çevirebilirsin.`, `Your plan came from the wheel. You can spin again from ${date}.`);
  return { enabled, signedIn: true, email: user.email, canSpin: false, message };
}

export async function enterWheelAction(input: { email: string; consent: boolean }): Promise<WheelResult> {
  const locale = await getLocale();
  if (!(await getWheelEnabled())) return { status: "error", message: await localizeMessage(t(locale, "Çark şu anda kapalı.", "The wheel is closed at the moment."))};
  const parsed = schemaFor(locale).safeParse(input);
  if (!parsed.success) return { status: "error", message: await localizeMessage(parsed.error.issues[0]?.message ?? t(locale, "Bilgileri kontrol et.", "Check your details."))};
  try {
    const user = await getAuthContext();
    const { prizeIndex } = await enterWheel(parsed.data.email, await requestIp(), locale === "en" ? "en" : "tr", user ? { id: user.id, email: user.email } : null);
    return { status: "success", prizeIndex };
  } catch (error) {
    if (error instanceof WheelError) return { status: "error", message: t(locale, error.message, error.en) };
    console.error("[wheel] enter failed", error);
    return { status: "error", message: await localizeMessage(t(locale, "Bir sorun oluştu. Lütfen tekrar dene.", "Something went wrong. Please try again."))};
  }
}
