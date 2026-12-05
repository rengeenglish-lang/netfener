import type { Metadata } from "next";
import Link from "next/link";
import { Clock, ListChecks } from "lucide-react";
import { PageHero } from "@/components/ui/PageHero";
import { getAuthContext } from "@/server/auth/context";
import { getPlanAccess } from "@/server/services/plans.service";
import { releasedCount, releasedNumbers } from "@/lib/online-denemeler/catalog";
import { denemeNo, denemeTitle, FREE_YDS_DENEME_COUNT, isFreeDeneme, startHref, trackBySlug, TRACKS } from "@/lib/online-denemeler/tracks";
import { PublicDenemeGrid, type PublicBatch, type TileState } from "@/components/online-deneme/PublicDenemeGrid";

export const metadata: Metadata = {
  title: "YDS ve YÖKDİL Online Denemeler",
  description: "Gerçek sınav formatında 80 soruluk YDS ve YÖKDİL (Sosyal, Sağlık, Fen) denemeleri: 180 dakikalık geri sayım, anında puan ve soru soru çözümler.",
  alternates: { canonical: "/denemeler" },
};

export default async function DenemelerHubPage({ searchParams }: { searchParams: Promise<{ sinav?: string }> }) {
  const track = trackBySlug((await searchParams).sinav) ?? TRACKS[0];
  const user = await getAuthContext();
  const access = await getPlanAccess(user);
  const released = new Set(releasedNumbers(track));
  const planned = Math.max(track.planned, Math.ceil(released.size / 10) * 10);
  const batches: PublicBatch[] = Array.from({ length: planned / 10 }, (_, b) => {
    const from = b * 10 + 1;
    return {
      label: `${b + 1}. paket · Deneme ${from}–${from + 9}`,
      tiles: Array.from({ length: 10 }, (_, i) => {
        const local = from + i;
        const no = denemeNo(track, local);
        const free = isFreeDeneme(no);
        const state: TileState = !user ? "guest" : free || access.can("MOCK_EXAMS") ? "open" : "plan";
        return { local, title: denemeTitle(no), href: startHref(no), free, released: released.has(local), state };
      }),
    };
  });

  return (
    <main className="inner-page mx-auto w-full max-w-[1320px] px-4 py-14 sm:px-6 lg:px-8">
      <section aria-labelledby="exam-library-heading" className="mb-8">
        <h2 id="exam-library-heading" className="text-lg font-bold">Hangi sınava hazırlanıyorsun?</h2>
        <p className="mt-1 text-sm text-[color:var(--muted)]">Sınavını seç, doğrudan test kütüphanesine git.</p>
        <nav aria-label="Deneme kütüphaneleri" className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {[
            { href: "#yds-yokdil", label: "YDS / YÖKDİL", desc: "80 soruluk online denemeler" },
            { href: "/ielts/testler", label: "IELTS", desc: "Listening, Reading, Writing, Speaking" },
            { href: "/toefl/testler", label: "TOEFL iBT", desc: "TOEFL test kütüphanesi" },
            { href: "/cambridge/testler", label: "Cambridge", desc: "Starters, Movers, Flyers, A2, B1" },
            { href: "/exams/pte/denemeler", label: "PTE", desc: "PTE deneme seçenekleri" },
            { href: "/dashboard/progress", label: "Sonuçlarım", desc: "Tamamladığım çalışmalar" },
          ].map(item => <Link key={item.href} href={item.href} className="rounded-2xl border border-[color:var(--border)] bg-[color:var(--surface)] p-4 transition hover:border-[color:var(--accent)] focus-ring"><strong className="block">{item.label} →</strong><span className="mt-1 block text-xs leading-5 text-[color:var(--muted)]">{item.desc}</span></Link>)}
        </nav>
      </section>
      <div id="yds-yokdil" className="scroll-mt-40" />
      <PageHero>
        <p className="eyebrow">Denemeler</p>
        <h1 className="page-title">YDS ve YÖKDİL online denemeleri</h1>
        <p className="page-copy">Her deneme gerçek sınavın soru tiplerini ve sırasını izler: 80 soru, 180 dakika. e-sınav ekranına benzer geri sayımla çöz, bitirdiğin anda puanını ve her sorunun çözümünü gör.</p>
        <div className="mt-5 flex flex-wrap gap-3 text-sm font-bold">
          <span className="inline-flex items-center gap-2 rounded-2xl border border-[color:var(--border)] px-4 py-2"><ListChecks size={16} aria-hidden="true" /> 80 soru · A–E</span>
          <span className="inline-flex items-center gap-2 rounded-2xl border border-[color:var(--border)] px-4 py-2"><Clock size={16} aria-hidden="true" /> 180 dakika</span>
          <span className="inline-flex items-center gap-2 rounded-2xl border border-[color:var(--border)] px-4 py-2">İlk {FREE_YDS_DENEME_COUNT} YDS denemesi ücretsiz</span>
        </div>
      </PageHero>

      <nav aria-label="Sınav" className="mt-10 flex flex-wrap gap-2">
        {TRACKS.map((t) => (
          <Link
            key={t.slug}
            href={t.slug === "yds" ? "/denemeler" : `/denemeler?sinav=${t.slug}`}
            scroll={false}
            aria-current={t.slug === track.slug ? "page" : undefined}
            className={`rounded-full border px-4 py-2 text-sm font-bold transition ${t.slug === track.slug ? "border-[color:var(--accent)] bg-[color:var(--accent)] text-[color:var(--on-accent)]" : "border-[color:var(--border)] bg-[color:var(--surface)] text-[color:var(--foreground)] hover:border-[color:var(--accent)]"}`}
          >
            {t.name} ({releasedCount(t)})
          </Link>
        ))}
      </nav>

      <p className="mt-4 text-sm leading-6 text-[color:var(--muted)]">
        {track.family === "yds"
          ? "Kelime, dil bilgisi, cloze, çeviri, okuma, diyalog ve paragraf soruları."
          : "Okuma ve cloze metinleri bu alanın akademik konularından seçilir."}{" "}
        {!user
          ? "Tüm denemeleri inceleyebilirsin; çözmeye başlamak için üye olman yeterli."
          : track.slug === "yds" && !access.can("MOCK_EXAMS")
            ? `İlk ${FREE_YDS_DENEME_COUNT} deneme ücretsiz; diğerleri Deneme Sınavı planıyla açılır.`
            : !access.can("MOCK_EXAMS")
              ? "Bu denemeler Deneme Sınavı planlarına dahildir."
              : null}{" "}
        <Link href={`/exams/${track.examSlug}/denemeler`} className="font-bold underline">Sınav sayfası</Link>
      </p>

      <PublicDenemeGrid batches={batches} />

    </main>
  );
}
