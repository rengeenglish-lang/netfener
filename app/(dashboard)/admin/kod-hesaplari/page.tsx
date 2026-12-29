import type { Metadata } from "next";
import { requireOwner } from "@/server/auth/context";
import { db } from "@/server/db";
import { listCodeAccounts } from "@/server/services/code-accounts.service";
import { CodeAccountsManager } from "@/components/admin/CodeAccountsManager";
import { INTEREST_EXAMS } from "@/lib/exam-interests";
import { LEVELS as CAMBRIDGE_LEVELS } from "@/content/cambridge-tests/registry";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return { title: t(locale, "Kodlu hesaplar", "Code accounts") };
}

/** Super Admin: accounts that sign in with a code (BookR Class style); only an admin changes the code. */
export default async function CodeAccountsPage() {
  const owner = await requireOwner();
  const [accounts, courses, locale] = await Promise.all([
    listCodeAccounts(),
    db.apCourse.findMany({ where: { teacherId: owner.id }, orderBy: { name: "asc" }, select: { id: true, name: true } }),
    getLocale(),
  ]);
  const L = (tr: string, en: string) => t(locale, tr, en);
  return (
    <div>
      <p className="eyebrow">{L("Yönetim", "Admin")}</p>
      <h1 className="page-title">{L("Kodlu hesaplar", "Code accounts")}</h1>
      <p className="page-copy">{L("E-posta ya da şifre olmadan, yalnızca bir giriş koduyla giriş yapan hesaplar oluşturun (BookR Class gibi). Kişi giriş sayfasında “Giriş kodun var mı?” kutusuna kodunu yazar. Bu hesaplar şifrelerini, kodlarını veya e-postalarını kendileri değiştiremez; yeni kodu yalnızca siz verebilirsiniz. Kodlar şifreli olarak saklanır ve bu sayfada her zaman görünür; yalnızca siz görebilirsiniz. Bir kod paylaşıldıysa ya da kaybolduysa “Yeni kod” verin, eskisi hemen çalışmaz olur.", "Create accounts that sign in with a code only, without an email or password (like BookR Class). The person types the code in the “Have a sign-in code?” box on the sign-in page. These accounts cannot change their password, code or email themselves; only you can give a new code. Codes are kept encrypted and always shown on this page, to you only. If a code was shared or lost, give a “New code”; the old one stops working at once.")}</p>
      <div className="mt-8"><CodeAccountsManager accounts={accounts} courses={courses} exams={INTEREST_EXAMS.map((e) => ({ id: e.code, name: e.label }))} cambridge={CAMBRIDGE_LEVELS.map((l) => ({ id: l.id, name: `${l.name} (${l.cefr})` }))} /></div>
    </div>
  );
}
