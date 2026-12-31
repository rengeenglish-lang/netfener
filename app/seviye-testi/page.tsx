import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Clock, Mail, UserX } from "lucide-react";
import { listPublicLevelExams } from "@/server/services/public-level-test.service";
import { examFamilyForCode } from "@/lib/diagnostics/exam-family";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return {
    title: t(locale, "Ücretsiz İngilizce Seviye Testleri", "Free English Level Tests"),
    description: t(locale, "Üye olmadan ücretsiz seviye testi çöz: Genel İngilizce (CEFR A1–C2), IELTS, TOEFL, PTE, YDS ve YÖKDİL. Sonucunu hemen gör, istersen e-postana gönder.", "Take a free level test without signing up: General English (CEFR A1–C2), IELTS, TOEFL, PTE, YDS and YÖKDİL. See your result at once and have it emailed to you if you like."),
    alternates: { canonical: "/seviye-testi" },
  };
}

export const revalidate = 600;

export default async function PublicLevelTestsPage() {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const exams = await listPublicLevelExams().catch(() => []);
  const cards = [
    { href: "/seviye-testi/genel-ingilizce", title: L("Genel İngilizce", "General English"), copy: L("Dil bilgisi ve kelime, A1’den C2’ye 30 soru. Tahmini CEFR seviyeni öğren.", "Grammar and vocabulary, 30 questions from A1 to C2. Get your estimated CEFR level."), meta: L("30 soru · ~10 dk", "30 questions · ~10 min") },
    ...exams.map((e) => ({
      href: `/seviye-testi/${e.slug}`,
      title: e.name,
      copy: examFamilyForCode(e.code) === "ACADEMIC_SKILLS"
        ? L("Akademik okuma soruları; sonucun tahmini CEFR seviyesi ve konu dökümüyle.", "Academic reading questions; your result with an estimated CEFR level and topic breakdown.")
        : L("Kelime, dil bilgisi, çeviri ve okuma; hangi konularda eksik olduğunu gör.", "Vocabulary, grammar, translation and reading; see which topics you are missing."),
      meta: L("~20 dk", "~20 min"),
    })),
  ];
  return (
    <main id="main-content" className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6">
      <p className="eyebrow">{L("Ücretsiz · üyelik gerekmez", "Free · no sign-up")}</p>
      <h1 className="page-title">{L("Seviyeni şimdi öğren.", "Find your level now.")}</h1>
      <p className="page-copy">{L("Bir test seç, soruları çöz, sonucunu hemen gör. İstersen sonucunu e-postana da gönderebilirsin.", "Pick a test, answer the questions and see your result at once. You can also have it sent to your email.")}</p>
      <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold text-[color:var(--muted)]">
        <li className="flex items-center gap-2"><UserX size={16} aria-hidden="true" />{L("Hesap açmadan", "No account needed")}</li>
        <li className="flex items-center gap-2"><Clock size={16} aria-hidden="true" />{L("10–20 dakika", "10–20 minutes")}</li>
        <li className="flex items-center gap-2"><Mail size={16} aria-hidden="true" />{L("Sonuç e-postana", "Result to your email")}</li>
      </ul>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((c) => (
          <Link key={c.href} href={c.href} className="dashboard-panel flex flex-col gap-2 transition hover:-translate-y-0.5 hover:border-[color:var(--accent)]">
            <span className="text-xs font-bold uppercase tracking-wide text-[color:var(--muted)]">{c.meta}</span>
            <span className="text-xl font-extrabold">{c.title}</span>
            <span className="text-sm leading-6 text-[color:var(--muted)]">{c.copy}</span>
            <span className="mt-auto flex items-center gap-1 pt-2 text-sm font-bold text-[color:var(--accent-strong)]">{L("Teste başla", "Start the test")} <ArrowRight size={15} aria-hidden="true" /></span>
          </Link>
        ))}
      </div>
      <p className="mt-8 text-xs leading-5 text-[color:var(--muted)]">{L("Bu testler kısa tahminlerdir; resmî sınav puanı veya sertifika değildir. Cambridge (ESOL) seviye denemeleri üyelere açıktır.", "These tests are short estimates, not official exam scores or certificates. Cambridge (ESOL) level mocks are open to members.")}</p>
    </main>
  );
}
