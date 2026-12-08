import type { Metadata } from "next";
import Link from "next/link";
import { Clock, ListChecks, Timer } from "lucide-react";
import { PageHero } from "@/components/ui/PageHero";
import { getAuthContext } from "@/server/auth/context";
import { getPlanAccess } from "@/server/services/plans.service";
import { releasedCount, releasedNumbers } from "@/lib/online-denemeler/catalog";
import { denemeNo, denemeTitle, FREE_DENEME_COPY, isFreeDeneme, startHref, trackBySlug, TRACKS } from "@/lib/online-denemeler/tracks";
import { PublicDenemeGrid, type PublicBatch, type TileState } from "@/components/online-deneme/PublicDenemeGrid";
import { savedTestRefs } from "@/server/services/saved-tests.service";
import { savedTestRef } from "@/lib/saved-tests";
import { IELTS_TESTS } from "@/content/ielts-tests/registry";
import { ChoiceCard } from "@/components/ui/ChoiceCard";
import { ExamAddButton } from "@/components/exams/ExamAddButton";
import { myExamKeys } from "@/server/services/exam-picks.service";
import type { InterestCode } from "@/lib/exam-interests";
import { PLATFORM_EXAMS } from "@/lib/platform";
import { TOEFL_TESTS } from "@/content/toefl-tests/registry";

/** Other exam libraries, shown as extra pills after the YDS / YÖKDİL tracks. */
const OTHER_LIBRARIES = [
  { key: "ielts", label: `IELTS (${IELTS_TESTS.length})`, href: "/ielts/testler" },
  { key: "toefl", label: `TOEFL (${TOEFL_TESTS.length})`, href: "/toefl/testler" },
  { key: "pte", label: "PTE (yakında)", href: "/exams/pte/denemeler" },
];

export const metadata: Metadata = {
  title: "YDS ve YÖKDİL Online Denemeler",
  description: "Gerçek sınav formatında 80 soruluk YDS ve YÖKDİL (Sosyal, Sağlık, Fen) denemeleri: 180 dakikalık geri sayım, anında puan ve soru soru çözümler.",
  alternates: { canonical: "/denemeler" },
};

const colour = (slug: string) => PLATFORM_EXAMS.find((e) => e.slug === slug)?.color ?? "#138a43";
const YOKDIL_FIELD_COPY: Record<string, string> = {
  "yokdil-sosyal-bilimler": "Sosyal bilim metinleriyle okuma, cloze ve çeviri soruları.",
  "yokdil-saglik-bilimleri": "Tıp ve sağlık metinleriyle okuma, cloze ve çeviri soruları.",
  "yokdil-fen-bilimleri": "Fen ve mühendislik metinleriyle okuma, cloze ve çeviri soruları.",
};

/** Every exam with online denemeler, as cards: each opens that exam's own deneme list or library. */
const TRACK_EXAM: Record<string, InterestCode> = { yds: "YDS", "yokdil-sosyal-bilimler": "YOKDIL_SOSYAL", "yokdil-saglik-bilimleri": "YOKDIL_SAGLIK", "yokdil-fen-bilimleri": "YOKDIL_FEN" };

const HUB_CARDS: { key: string; exam?: InterestCode | "ESOL"; href: string; colour: string; badge: string; title: string; meta: string; copy: string; cta: string; muted?: boolean }[] = [
  ...TRACKS.map((t) => ({
    key: t.slug,
    exam: TRACK_EXAM[t.slug],
    href: `/denemeler?sinav=${t.slug}`,
    colour: colour(t.family === "yds" ? "yds" : "yokdil"),
    badge: t.family === "yds" ? "Y" : "Ö",
    title: t.name,
    meta: `${releasedCount(t)} deneme · 80 soru · 180 dk`,
    copy: `${t.family === "yds" ? "Kelime, dil bilgisi, cloze, çeviri ve paragraf." : YOKDIL_FIELD_COPY[t.slug]} İlk deneme ücretsiz.`,
    cta: "Denemeleri gör",
  })),
  { key: "ielts", exam: "IELTS", href: "/ielts/testler", colour: colour("ielts"), badge: "I", title: "IELTS", meta: `${IELTS_TESTS.length} test · Academic ve General`, copy: "Bilgisayarda yapılan IELTS ekranının düzeninde Listening, Reading, Writing ve Speaking.", cta: "Testleri gör" },
  { key: "toefl", exam: "TOEFL", href: "/toefl/testler", colour: colour("toefl"), badge: "T", title: "TOEFL iBT", meta: `${TOEFL_TESTS.length} deneme · 2026 formatı`, copy: "Adaptif Reading ve Listening, yeni Writing ve Speaking görevleriyle tam denemeler.", cta: "Denemeleri gör" },
  { key: "esol", exam: "ESOL", href: "/esol", colour: "#d97706", badge: "E", title: "ESOL (Cambridge)", meta: "Starters'tan B1 Preliminary'ye beş seviye", copy: "Çocuklar ve gençler için resimli Cambridge English pratik testleri.", cta: "Seviyeleri gör" },
  { key: "pte", href: "/exams/pte/denemeler", colour: colour("pte"), badge: "P", title: "PTE Academic", meta: "Yakında", copy: "PTE Academic denemeleri hazırlanıyor.", cta: "Sınav sayfası", muted: true },
];

/** Ekle on each card adds the exam (one without an Family / Friends) and opens its denemeler; what opens follows the plan. */
async function DenemeHub() {
  const user = await getAuthContext();
  const mine = user ? await myExamKeys(user.id) : [];
  return (
    <main className="inner-page mx-auto w-full max-w-[1320px] px-4 py-14 sm:px-6 lg:px-8">
      <PageHero>
        <p className="eyebrow">Denemeler</p>
        <h1 className="page-title">Hangi sınava hazırlanıyorsun?</h1>
        <p className="page-copy">Sınavını <strong>Ekle</strong>; o sınavın gerçek formatındaki online denemeleri açılır. Hangi denemelerin açık olduğu planına göre belirlenir: ücretsiz planda her sınavın ilk denemesi, Başlangıç&apos;ta 10 deneme, Pro ve Premium&apos;da tüm denemeler.</p>
      </PageHero>
      <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {HUB_CARDS.map(({ key, exam, ...card }) => (
          <ChoiceCard
            key={key}
            {...card}
            action={
              exam === "ESOL" ? (
                <Link href="/esol" className="inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-sm font-black text-white" style={{ background: card.colour }}>{mine.includes("ESOL") ? "Eklendi · Aç" : "Ekle · seviye seç"}</Link>
              ) : exam ? (
                <ExamAddButton code={exam} name={card.title} colour={card.colour} added={mine.includes(exam)} dashboardHref={card.href} signInNext="/denemeler" />
              ) : undefined
            }
          />
        ))}
      </div>
    </main>
  );
}

export default async function DenemelerHubPage({ searchParams }: { searchParams: Promise<{ sinav?: string }> }) {
  const track = trackBySlug((await searchParams).sinav);
  if (!track) return <DenemeHub />;
  const user = await getAuthContext();
  const [access, saved] = await Promise.all([getPlanAccess(user), savedTestRefs(user?.id)]);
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
        const testRef = savedTestRef("deneme", no);
        return { local, title: denemeTitle(no), href: startHref(no), free, released: released.has(local), state, testRef, saved: saved.has(testRef) };
      }),
    };
  });

  return (
    <main className="inner-page mx-auto w-full max-w-[1320px] px-4 py-14 sm:px-6 lg:px-8">
      <Link href="/denemeler" className="ghost-button -ml-4 mb-2">← Tüm sınavlar</Link>
      <PageHero>
        <p className="eyebrow">Denemeler</p>
        <h1 className="page-title">{track.name} online denemeleri</h1>
        <p className="page-copy">Her deneme gerçek sınavın soru tiplerini ve sırasını izler: 80 soru, 180 dakika. e-sınav ekranına benzer geri sayımla çöz, bitirdiğin anda puanını ve her sorunun çözümünü gör.</p>
        <div className="mt-5 flex flex-wrap gap-3 text-sm font-bold">
          <span className="inline-flex items-center gap-2 rounded-2xl border border-[color:var(--border)] px-4 py-2"><ListChecks size={16} aria-hidden="true" /> 80 soru · A–E</span>
          <span className="inline-flex items-center gap-2 rounded-2xl border border-[color:var(--border)] px-4 py-2"><Clock size={16} aria-hidden="true" /> 180 dakika</span>
          <span className="inline-flex items-center gap-2 rounded-2xl border border-[color:var(--border)] px-4 py-2">{FREE_DENEME_COPY}</span>
        </div>
      </PageHero>

      <nav aria-label="Sınav" className="mt-10 flex flex-wrap gap-2">
        {TRACKS.map((t) => (
          <Link
            key={t.slug}
            href={`/denemeler?sinav=${t.slug}`}
            scroll={false}
            aria-current={t.slug === track.slug ? "page" : undefined}
            className={`rounded-full border px-4 py-2 text-sm font-bold transition ${t.slug === track.slug ? "border-[color:var(--accent)] bg-[color:var(--accent)] text-[color:var(--on-accent)]" : "border-[color:var(--border)] bg-[color:var(--surface)] text-[color:var(--foreground)] hover:border-[color:var(--accent)]"}`}
          >
            {t.name} ({releasedCount(t)})
          </Link>
        ))}
        {OTHER_LIBRARIES.map((l) => (
          <Link key={l.key} href={l.href} className="rounded-full border border-[color:var(--border)] bg-[color:var(--surface)] px-4 py-2 text-sm font-bold text-[color:var(--foreground)] transition hover:border-[color:var(--accent)]">
            {l.label}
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
            ? "İlk deneme ücretsiz; diğerleri Deneme Sınavı planıyla açılır."
            : !access.can("MOCK_EXAMS")
              ? "Bu denemeler Deneme Sınavı planlarına dahildir."
              : null}{" "}
        <Link href={`/exams/${track.examSlug}/denemeler`} className="font-bold underline">Sınav sayfası</Link>
      </p>

      <PublicDenemeGrid batches={batches} signedIn={Boolean(user)} />

      <div className="mt-12" />
      <section className="panel mt-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="eyebrow">IELTS</p>
          <h2 className="mt-2 text-xl font-black text-[color:var(--foreground)]">IELTS test kütüphanesi</h2>
          <p className="mt-2 text-sm leading-6 text-[color:var(--muted)]">Bilgisayarda yapılan IELTS ekranının düzeninde Listening, Reading, Writing ve Speaking testleri.</p>
        </div>
        <Link href="/ielts/testler" className="primary-button"><Timer size={16} aria-hidden="true" /> Kütüphaneyi aç</Link>
      </section>

      <section className="panel mt-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="eyebrow">TOEFL iBT</p>
          <h2 className="mt-2 text-xl font-black text-[color:var(--foreground)]">TOEFL iBT deneme kütüphanesi</h2>
          <p className="mt-2 text-sm leading-6 text-[color:var(--muted)]">2026 formatında adaptif Reading ve Listening, yeni Writing ve Speaking görevleriyle tam denemeler.</p>
        </div>
        <Link href="/toefl/testler" className="primary-button"><Timer size={16} aria-hidden="true" /> Kütüphaneyi aç</Link>
      </section>
    </main>
  );
}
