import { isAdmin } from "@/lib/roles";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { getAuthContext } from "@/server/auth/context";
import { safeNextPath } from "@/lib/availability";
import { db } from "@/server/db";
import { staffLandingPath, studentLandingPath } from "@/server/services/exam-subsite.service";
import { recordRegistrationAttribution } from "@/server/services/seo/conversions.service";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return { title: t(locale, "Giriş tamamlanıyor", "Completing sign-in"), robots: { index: false, follow: false } };
}

/** Post-Google hop: records the article attribution for brand-new accounts, then sends the user on. */
export default async function CompleteSignIn({ searchParams }: { searchParams: Promise<{ next?: string; src?: string }> }) {
  const user = await getAuthContext();
  if (!user) redirect("/sign-in");
  const params = await searchParams;
  if (params.src) {
    const row = await db.user.findUnique({ where: { id: user.id }, select: { createdAt: true } });
    if (row && Date.now() - row.createdAt.getTime() < 15 * 60_000)
      await recordRegistrationAttribution(user.id, params.src).catch(() => undefined);
  }
  const staff = user.role === "TEACHER" || user.role === "AP_ADMIN" || isAdmin(user.role);
  redirect(safeNextPath(params.next) ?? (staff ? await staffLandingPath(user) : await studentLandingPath(user.id)));
}
