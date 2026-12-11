import { PageHero } from "@/components/ui/PageHero";
import Link from "next/link";
import type { Metadata } from "next";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return { title: t(locale, "Faydalı Araçlar", "Useful Tools") };
}

const tools = (L: (tr: string, en: string) => string) => [
  {
    href: "/sozluk",
    title: L("Netfener Sözlük", "Netfener Dictionary"),
    description: L("İngilizce–Türkçe / Türkçe–İngilizce sözlük: phrasal verb'ler, akademik ve alan terimleri, telaffuz.", "English–Turkish / Turkish–English dictionary: phrasal verbs, academic and field terms, pronunciation."),
  },
  {
    href: "/thesaurus",
    title: "Netfener Thesaurus",
    description: L("142 binden fazla İngilizce kelime için eş anlamlı, zıt anlamlı ve ilişkili kelimeler.", "Synonyms, antonyms and related words for more than 142,000 English words."),
  },
  {
    href: "/tools/score-calculator",
    title: L("Puan Hesaplama", "Score Calculator"),
    description: L("Doğru sayına göre tahmini bant/puan aralığını gör.", "See your estimated band or score range from your number of correct answers."),
  },
  {
    href: "/tools/guidance",
    title: L("Rehberlik Aracı", "Guidance Tool"),
    description: L("Sınavını ve hedefini seç, sana uygun paketi gör.", "Choose your exam and goal to see the package that suits you."),
  },
  {
    href: "/tools/exam-calendar",
    title: L("ÖSYM Sınav Takvimi", "ÖSYM Exam Calendar"),
    description: L("Tüm sınav tarihlerini tek takvimde bulun.", "Find all exam dates in one calendar."),
  },
  {
    href: "/tools/free-resources",
    title: L("Ücretsiz Kaynaklar", "Free Resources"),
    description: L("İndirilebilir kelime listeleri ve çalışma kağıtları.", "Downloadable word lists and worksheets."),
  },
];

export default async function ToolsIndexPage() {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  return (
    <main className="inner-page mx-auto w-full max-w-[1320px] px-4 py-14 sm:px-6 lg:px-8">
      <PageHero>
        <p className="eyebrow">{L("Faydalı Araçlar", "Useful Tools")}</p>
        <h1 className="page-title">
          {L("Sınav hazırlığını destekleyen ücretsiz araçlar", "Free tools that support your exam preparation")}
        </h1>
      </PageHero>
      <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2">
        {tools(L).map((tool) => (
          <Link
            key={tool.href}
            href={tool.href}
            className="panel transition hover:-translate-y-1"
          >
            <h2 className="text-xl font-black text-[color:var(--foreground)]">
              {tool.title}
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              {tool.description}
            </p>
          </Link>
        ))}
      </div>
    </main>
  );
}
