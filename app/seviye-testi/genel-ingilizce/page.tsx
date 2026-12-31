import type { Metadata } from "next";
import Link from "next/link";
import { auth } from "@/auth";
import { GENERAL_KEY, generalEnglishQuestions } from "@/server/services/public-level-test.service";
import { PublicLevelTest } from "@/components/level-test/PublicLevelTest";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return {
    title: t(locale, "Ücretsiz Genel İngilizce Seviye Testi (CEFR A1–C2)", "Free General English Level Test (CEFR A1–C2)"),
    description: t(locale, "30 soruluk ücretsiz İngilizce seviye testi. Üye olmadan çöz, tahmini CEFR seviyeni hemen öğren.", "A free 30-question English level test. Take it without signing up and get your estimated CEFR level at once."),
    alternates: { canonical: "/seviye-testi/genel-ingilizce" },
  };
}

export default async function PublicGeneralEnglishPage() {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const session = await auth().catch(() => null);
  return (
    <main id="main-content" className="mx-auto w-full max-w-3xl space-y-6 px-4 py-10 sm:px-6">
      <div>
        <Link href="/seviye-testi" className="ghost-button mb-4 -ml-4">{L("← Seviye testleri", "← Level tests")}</Link>
        <p className="eyebrow">CEFR A1–C2 · General English</p>
        <h1 className="page-title">{L("Genel İngilizce Seviye Testi", "General English Level Test")}</h1>
        <p className="page-copy">{L("Günlük İngilizce dil bilgisi ve kelime becerini ölçen 30 soru, yaklaşık 10 dakika. Sorular A1’den C2’ye doğru zorlaşır; bilmediklerini boş bırakabilirsin.", "30 questions on everyday English grammar and vocabulary, about 10 minutes. Questions get harder from A1 to C2; you can leave the ones you don't know blank.")}</p>
      </div>
      <PublicLevelTest testKey={GENERAL_KEY} questions={generalEnglishQuestions()} signedIn={Boolean(session?.user)} />
    </main>
  );
}
