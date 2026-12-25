import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getAuthContext } from "@/server/auth/context";
import { db } from "@/server/db";
import { studentLandingPath } from "@/server/services/exam-subsite.service";
import { FirstLoginForm } from "@/components/auth/FirstLoginForm";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return { title: t(locale, "Şifreni belirle", "Set your password"), robots: { index: false, follow: false } };
}

/** Students made from a school list land here on their first sign-in and cannot go anywhere else until done. */
export default async function FirstPasswordPage() {
  const user = await getAuthContext();
  if (!user) redirect("/sign-in");
  const row = await db.user.findUnique({ where: { id: user.id }, select: { mustChangePassword: true } });
  if (!row?.mustChangePassword) redirect(await studentLandingPath(user.id));
  const locale = await getLocale();
  return (
    <main className="mx-auto w-full max-w-md px-4 py-12">
      <h1 className="page-title">{t(locale, "Şifreni belirle", "Set your password")}</h1>
      <div className="mt-6"><FirstLoginForm name={user.name.split(" ")[0]} /></div>
    </main>
  );
}
