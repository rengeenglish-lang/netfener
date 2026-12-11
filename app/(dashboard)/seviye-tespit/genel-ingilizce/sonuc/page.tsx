import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getAuthContext } from "@/server/auth/context";
import { db } from "@/server/db";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return { title: t(locale, "Genel İngilizce CEFR Sonucu", "General English CEFR Result") };
}

export default async function GeneralEnglishResultPage() {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const user = await getAuthContext();
  if (!user) return null;
  const result = await db.englishPlacement.findFirst({ where: { userId: user.id }, orderBy: { createdAt: "desc" } });
  if (!result) redirect("/seviye-tespit/genel-ingilizce");
  return (
    <main className="mx-auto w-full max-w-3xl space-y-6 px-4 py-10 sm:px-6">
      <p className="eyebrow">General English · CEFR</p>
      <h1 className="page-title">{L("Genel İngilizce test sonucun", "Your General English test result")}</h1>
      <section className="dashboard-panel space-y-4">
        <h2 className="text-lg font-bold">Tahmini CEFR seviyen</h2>
        <p className="text-5xl font-black text-[color:var(--accent-strong)]">{result.cefr}</p>
        <p>{L(`${result.total} soruda ${result.correct} doğru cevap.`, `${result.correct} correct answers out of ${result.total}.`)}</p>
        <p className="text-sm leading-6 text-[color:var(--muted)]">{L("Her seviyedeki 5 sorudan en az 3 doğru cevapla, önceki seviyeleri de geçerek ilerlersin. A1 sorularında 3 doğrunun altındaysan başlangıç düzeyinden çalışmaya başlayabilirsin. Bu kısa test dil bilgisi ve kelime becerilerine dayalı bir tahmindir; resmî CEFR sertifikası değildir. Konuşma, dinleme ve yazma ayrıca değerlendirilmelidir.", "You move up a level by answering at least 3 of its 5 questions correctly, having passed the levels below. If you got fewer than 3 right at A1, you can start from beginner level. This short test is an estimate based on grammar and vocabulary; it is not an official CEFR certificate. Speaking, listening and writing should be assessed separately.")}</p>
      </section>
      <div className="flex flex-wrap gap-3">
        <Link href="/seviye-tespit/genel-ingilizce" className="primary-button">{L("Tekrar çöz", "Retake")}</Link>
        <Link href="/seviye-tespit/yeni" className="secondary-button">{L("Diğer seviye testleri", "Other level tests")}</Link>
      </div>
    </main>
  );
}
