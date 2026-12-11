import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { Network, SearchCheck, ShieldCheck } from "lucide-react";
import meta from "@/data/wordnet/meta.json";
import { ThesaurusSearch } from "@/components/thesaurus/ThesaurusSearch";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return {
  title: t(locale, "İngilizce Thesaurus — Eş ve Zıt Anlamlı Kelimeler", "English Thesaurus — Synonyms and Antonyms"),
  description: t(locale, "İngilizce kelimelerin eş anlamlılarını, zıt anlamlılarını, ilgili kelimelerini ve farklı anlamlarını ücretsiz ara.", "Search synonyms, antonyms, related words and the different meanings of English words, for free."),
  alternates: { canonical: "/thesaurus" },
};
}

type Props = { searchParams: Promise<{ q?: string | string[] }> };

export default async function ThesaurusPage({ searchParams }: Props) {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const raw = (await searchParams).q;
  const query = (Array.isArray(raw) ? raw[0] : raw ?? "").slice(0, 80);
  return (
    <main className="inner-page mx-auto w-full max-w-[1000px] px-4 py-12 sm:px-6 lg:px-8">
      <header className="text-center">
        <p className="eyebrow">{L("Ücretsiz WordNet aracı", "Free WordNet tool")}</p>
        <h1 className="page-title mt-2">Netfener Thesaurus</h1>
        <p className="page-copy mx-auto mt-3 max-w-2xl">
          {L("İngilizce kelimelerin eş anlamlılarını, zıt anlamlılarını, kullanım anlamlarını ve ilişkili kelimelerini keşfet.", "Explore synonyms, antonyms, meanings in use and related words for English words.")}
        </p>
      </header>

      <ThesaurusSearch key={query} initialQuery={query} />

      {!query ? (
        <>
          <ul className="mx-auto mt-6 flex max-w-3xl flex-wrap justify-center gap-2">
            {["important", "study", "improve", "happy", "difficult", "explain", "change", "effective"].map((word) => (
              <li key={word}><Link href={`/thesaurus?q=${word}`} className="rounded-full border border-[color:var(--border)] bg-white px-3 py-1.5 text-sm font-semibold hover:border-[color:var(--brand)]">{word}</Link></li>
            ))}
          </ul>
          <div className="mt-12 grid gap-5 md:grid-cols-3">
            <InfoCard icon={<SearchCheck size={22} />} title={L(`${meta.headwords.toLocaleString("tr-TR")} kelime`, `${meta.headwords.toLocaleString("en-GB")} words`)} copy={L(`${meta.senses.toLocaleString("tr-TR")} farklı anlam ve kullanım kaydı.`, `${meta.senses.toLocaleString("en-GB")} different meanings and uses.`)} />
            <InfoCard icon={<Network size={22} />} title={L("Anlam ağları", "Meaning networks")} copy={L("Eş anlamlı, zıt anlamlı ve kavramsal olarak ilişkili kelimeler.", "Synonyms, antonyms and conceptually related words.")} />
            <InfoCard icon={<ShieldCheck size={22} />} title={L("Ücretsiz ve yerel", "Free and local")} copy={L("Ücretli API yok; bütün aramalar Netfener içinde çalışır.", "No paid API; every search runs inside Netfener.")} />
          </div>
        </>
      ) : null}

      <p className="mt-12 text-center text-xs leading-5 text-[color:var(--muted)]">
        {L("Thesaurus verileri Princeton Üniversitesi WordNet 3.1 veritabanından türetilmiştir. WordNet lisansı ve kaynak bildirimi veri paketinde korunmaktadır.", "Thesaurus data is derived from Princeton University’s WordNet 3.1 database. The WordNet licence and attribution are kept in the data package.")}
      </p>
    </main>
  );
}

function InfoCard({ icon, title, copy }: { icon: ReactNode; title: string; copy: string }) {
  return (
    <section className="dashboard-panel">
      <div className="text-[color:var(--accent)]" aria-hidden="true">{icon}</div>
      <h2 className="mt-3 text-lg font-black">{title}</h2>
      <p className="mt-2 text-sm leading-6 text-[color:var(--muted)]">{copy}</p>
    </section>
  );
}
