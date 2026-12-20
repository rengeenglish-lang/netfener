"use server";
import { getLocale, localizeMessage } from "@/lib/i18n-server";

import { safeNextPath } from "@/lib/availability";
import { redirect } from "next/navigation";
import { db } from "@/server/db";
import { hashPassword } from "@/server/auth/password";
import { recordRegistrationAttribution } from "@/server/services/seo/conversions.service";
import { registerSchema } from "@/lib/validation/auth";
import { sendWelcomeVerification } from "@/server/services/account-email.service";
import { recordTermsAcceptance, setMarketingConsents } from "@/server/services/consent.service";
import { applyReferral, REFERRAL_COOKIE } from "@/server/services/referrals.service";
import { cookies } from "next/headers";
import { ebookFromNextPath } from "@/lib/ebook-library";
import { rememberEbook } from "@/server/services/ebook-library.service";
import { TEACHER_APPLICATION_HREF, applyAsTeacher, teacherApplicationInput } from "@/server/services/teacher-applications.service";

export type RegisterFormState = { status: "idle" | "error"; message?: string };

export async function registerAction(_prev: RegisterFormState, formData: FormData): Promise<RegisterFormState> {
  const parsed = registerSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    phone: formData.get("phone") || undefined,
    city: formData.get("city") ?? "",
    country: formData.get("country") ?? "",
    password: formData.get("password"),
  });
  if (!parsed.success) {
    const where = parsed.error.issues.some((i) => i.path[0] === "city" || i.path[0] === "country");
    return { status: "error", message: await localizeMessage(where ? "Lütfen ülkeni ve şehrini yaz." : "Lütfen bilgilerini kontrol et.")};
  }
  if (formData.get("terms") !== "on") return { status: "error", message: await localizeMessage("Devam etmek için Üyelik Sözleşmesi'ni kabul etmelisin.")};
  // Teachers sign up like everyone else and also file an application; an admin approves it.
  const asTeacher = formData.get("accountType") === "teacher";
  const teacher = asTeacher ? teacherApplicationInput({ institution: formData.get("institution"), subjects: formData.getAll("subject"), other: formData.get("otherSubject"), note: formData.get("note") }) : null;
  if (asTeacher && !teacher) return { status: "error", message: await localizeMessage("Öğretmen kaydı için kurumunu yaz ve öğrettiğin en az bir ders veya sınavı seç.")};


  const email = parsed.data.email.trim().toLowerCase();
  const existing = await db.user.findUnique({ where: { email } });
  if (existing) return { status: "error", message: await localizeMessage("Bu e-posta adresi zaten kayıtlı.")};

  const password = await hashPassword(parsed.data.password);
  // Everyone starts on the free plan, except a sign-up from an AP page, who gets the AP-only dashboard.
  const fromAp = /^\/(ap|dashboard\/ap)(\/|\?|#|$)/.test(String(formData.get("next") ?? ""));
  const user = await db.user.create({
    data: { name: parsed.data.name, email, phone: parsed.data.phone, city: parsed.data.city, country: parsed.data.country, password, role: "STUDENT", locale: await getLocale(), planChosenAt: fromAp ? null : new Date() },
  });
  if (teacher) await applyAsTeacher(user.id, teacher);
  const next = teacher ? TEACHER_APPLICATION_HREF : safeNextPath(formData.get("next"));
  const book = ebookFromNextPath(next);
  if (book) await rememberEbook(user.id, book.slug);

  // First-touch attribution to the article whose register link was used. Never blocks signup.
  await recordRegistrationAttribution(user.id, formData.get("src")).catch(() => undefined);
  // Proof of the sign-up boxes: the required agreement and each optional marketing channel.
  await recordTermsAcceptance(user.id, "REGISTER");
  await setMarketingConsents(
    user.id,
    { marketingEmail: formData.get("marketingEmail") === "on", marketingSms: formData.get("marketingSms") === "on", marketingPhone: formData.get("marketingPhone") === "on" },
    "REGISTER",
  );
  // Signed up through a friend's invite link: link the accounts and give the welcome coupon.
  const store = await cookies();
  await applyReferral(user.id, String(formData.get("ref") || store.get(REFERRAL_COOKIE)?.value || "")).catch((e) => console.error("[referral] apply failed", e));
  store.delete(REFERRAL_COOKIE);
  // Welcome + verification link. Never blocks signup; the dashboard offers a resend.
  const sent = await sendWelcomeVerification(user, book).catch(() => false);
  if (book) redirect(`/kitap-kaydini-tamamla?book=${book.slug}${sent ? "" : "&gonderim=basarisiz"}`);

redirect(`/sign-in?registered=${teacher ? "teacher" : "1"}${next ? `&next=${encodeURIComponent(next)}` : ""}`);
}
