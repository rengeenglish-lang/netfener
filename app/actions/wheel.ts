"use server";
import { localizeMessage } from "@/lib/i18n-server";

import { headers } from "next/headers";
import { z } from "zod";
import { enterWheel, WheelError } from "@/server/services/wheel.service";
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

export async function enterWheelAction(input: { email: string; consent: boolean }): Promise<WheelResult> {
  const locale = await getLocale();
  if (!(await getWheelEnabled())) return { status: "error", message: await localizeMessage(t(locale, "Çark şu anda kapalı.", "The wheel is closed at the moment."))};
  const parsed = schemaFor(locale).safeParse(input);
  if (!parsed.success) return { status: "error", message: await localizeMessage(parsed.error.issues[0]?.message ?? t(locale, "Bilgileri kontrol et.", "Check your details."))};
  try {
    const { prizeIndex } = await enterWheel(parsed.data.email, await requestIp(), locale === "en" ? "en" : "tr");
    return { status: "success", prizeIndex };
  } catch (error) {
    if (error instanceof WheelError) return { status: "error", message: await localizeMessage(t(locale, error.message, "This email address or this connection has already spun the wheel."))};
    console.error("[wheel] enter failed", error);
    return { status: "error", message: await localizeMessage(t(locale, "Bir sorun oluştu. Lütfen tekrar dene.", "Something went wrong. Please try again."))};
  }
}
