import type { Metadata } from "next";
import Link from "next/link";
import { Clock, ListChecks, Timer } from "lucide-react";
import { PageHero } from "@/components/ui/PageHero";
import { getAuthContext } from "@/server/auth/context";
import { getPlanAccess } from "@/server/services/plans.service";
import { releasedCount, releasedNumbers } from "@/lib/online-denemeler/catalog";
import { denemeNo, denemeTitle, FREE_DENEME_COPY, FREE_DENEME_COPY_EN, isFreeDeneme, startHref, trackBySlug, TRACK_NAME_EN, TRACKS } from "@/lib/online-denemeler/tracks";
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
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

/** Other exam libraries, shown as extra pills after the YDS / YÖKDİL tracks. */
const otherLibraries = (L: (tr: string, en: string) => string) => [
  { key: "ielts", label: `IELTS (${IELTS_TESTS.length})`, href: "/ielts/testler" },
  { key: "toefl", label: `TOEFL (${TOEFL_TESTS.length})`, href: "/toefl/testler" },
  { key: "pte", label: L("PTE (yakında)", "PTE (coming soon)"), href: "/exams/pte/denemeler" },
];

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return {
  title: t(locale, "YDS ve YÖKDİL Online Denemeler", "YDS and YÖKDİL Online Mocks"),
  description: t(locale, "Gerçek sınav formatında 80 soruluk YDS ve YÖKDİL (Sosyal, Sağlık, Fen) denemeleri: 180 dakikalık geri sayım, anında puan ve soru soru çözümler.", "80-question YDS and YÖKDİL (Social, Health, Science) mocks in the real exam format: a 180-minute countdown, an instant score and question-by-question solutions."),
  alternates: { canonical: "/denemeler" },
};
}

const colour = (slug: string) => PLATFORM_EXAMS.find((e) => e.slug === slug)?.color ?? "#138a43";
const YOKDIL_FIELD_COPY_EN: Record<string, string> = {
  "yokdil-sosyal-bilimler": "Reading, cloze and translation questions with social science texts.",
  "yokdil-saglik-bilimleri": "Reading, cloze and translation questions with medical and health texts.",
  "yokdil-fen-bilimleri": "Reading, cloze and translation questions with science and engineering texts.",
};
const YOKDIL_FIELD_COPY: Record<string, string> = {
  "yokdil-sosyal-bilimler": "Sosyal bilim metinleriyle okuma, cloze ve çeviri soruları.",
  "yokdil-saglik-bilimleri": "Tıp ve sağlık metinleriyle okuma, cloze ve çeviri soruları.",
  "yokdil-fen-bilimleri": "Fen ve mühendislik metinleriyle okuma, cloze ve çeviri soruları.",
};

/** Every exam with online denemeler, as cards: each opens that exam's own deneme list or library. */
const TRACK_EXAM: Record<string, InterestCode> = { yds: "YDS", "yokdil-sosyal-bilimler": "YOKDIL_SOSYAL", "yokdil-saglik-bilimleri": "YOKDIL_SAGLIK", "yokdil-fen-bilimleri": "YOKDIL_FEN" };

const hubCards = (L: (tr: string, en: string) => string): { key: string; exam?: InterestCode | "ESOL"; href: string; colour: string; badge: string; title: string; meta: string; copy: string; cta: string; muted?: boolean }[] => [
  ...TRACKS.map((t) => ({
    key: t.slug,
    exam: TRACK_EXAM[t.slug],
    href: `/denemeler?sinav=${t.slug}`,
    colour: colour(t.family === "yds" ? "yds" : "yokdil"),
    badge: t.family === "yds" ? "Y" : "Ö",
    title: L(t.name, TRACK_NAME_EN[t.slug] ?? t.name),
    meta: L(`${releasedCount(t)} deneme · 80 soru · 180 dk`, `${releasedCount(t)} mocks · 80 questions · 180 min`),
    copy: L(`${t.family === "yds" ? "Kelime, dil bilgisi, cloze, çeviri ve paragraf." : YOKDIL_FIELD_COPY[t.slug]} İlk deneme ücretsiz.`, `${t.family === "yds" ? "Vocabulary, grammar, cloze, translation and reading." : YOKDIL_FIELD_COPY_EN[t.slug]} First mock free.`),
    cta: L("Denemeleri gör", "See the mocks"),
  })),
  { key: "ielts", exam: "IELTS", href: "/ielts/testler", colour: colour("ielts"), badge: "I", title: "IELTS", meta: L(`${IELTS_TESTS.length} test · Academic ve General`, `${IELTS_TESTS.length} tests · Academic and General`), copy: L("Bilgisayarda yapılan IELTS ekranının düzeninde Listening, Reading, Writing ve Speaking.", "Listening, Reading, Writing and Speaking in the layout of the computer-delivered IELTS screen."), cta: L("Testleri gör", "See the tests") },
  { key: "toefl", exam: "TOEFL", href: "/toefl/testler", colour: colour("toefl"), badge: "T", title: "TOEFL iBT", meta: L(`${TOEFL_TESTS.length} deneme · 2026 formatı`, `${TOEFL_TESTS.length} mocks · 2026 format`), copy: L("Adaptif Reading ve Listening, yeni Writing ve Speaking görevleriyle tam denemeler.", "Full mocks with adaptive Reading and Listening and the new Writing and Speaking tasks."), cta: L("Denemeleri gör", "See the mocks") },
  { key: "esol", exam: "ESOL", href: "/esol", colour: "#d97706", badge: "E", title: "ESOL (Cambridge)", meta: L("Starters'tan B1 Preliminary'ye beş seviye", "Five levels from Starters to B1 Preliminary"), copy: L("Çocuklar ve gençler için resimli Cambridge English pratik testleri.", "Illustrated Cambridge English practice tests for children and teenagers."), cta: L("Seviyeleri gör", "See the levels") },
  { key: "pte", href: "/exams/pte/denemeler", colour: colour("pte"), badge: "P", title: "PTE Academic", meta: L("Yakında", "Coming soon"), copy: L("PTE Academic denemeleri hazırlanıyor.", "PTE Academic mocks are being prepared."), cta: L("Sınav sayfası", "Exam page"), muted: true },
];

/** Ekle on each card adds the exam (one without an Gold) and opens its denemeler; what opens follows the plan. */
async function DenemeHub() {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const user = await getAuthContext();
  const mine = user ? await myExamKeys(user.id) : [];
  return (
    <main className="inner-page mx-auto w-full max-w-[1320px] px-4 py-14 sm:px-6 lg:px-8">
      <PageHero>
        <p className="eyebrow">{L("Denemeler", "Mocks")}</p>
        <h1 className="page-title">{L("Hangi sınava hazırlanıyorsun?", "Which exam are you preparing for?")}</h1>
        <p className="page-copy">{locale === "en" ? <><strong>Add</strong> your exam to open its online mocks in the real exam format. Which mocks are open depends on your plan: the first mock of each exam on the free plan, 10 mocks on Starter, and all mocks on Pro and Premium.</> : <>Sınavını <strong>Ekle</strong>; o sınavın gerçek formatındaki online denemeleri açılır. Hangi denemelerin açık olduğu planına göre belirlenir: ücretsiz planda her sınavın ilk denemesi, Başlangıç&apos;ta 10 deneme, Pro ve Premium&apos;da tüm denemeler.</>}</p>
      </PageHero>
      <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {hubCards(L).map(({ key, exam, ...card }) => (
          <ChoiceCard
            key={key}
            {...card}
            action={
              exam === "ESOL" ? (
                <Link href="/esol" className="inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-sm font-black text-white" style={{ background: card.colour }}>{mine.includes("ESOL") ? L("Eklendi · Aç", "Added · Open") : L("Ekle · seviye seç", "Add · choose a level")}</Link>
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
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const track = trackBySlug((await searchParams).sinav);
  if (!track) return <DenemeHub />;
  const user = await getAuthContext();
  const [access, saved] = await Promise.all([getPlanAccess(user), savedTestRefs(user?.id)]);
  const released = new Set(releasedNumbers(track));
  const planned = Math.max(track.planned, Math.ceil(released.size / 10) * 10);
  const batches: PublicBatch[] = Array.from({ length: planned / 10 }, (_, b) => {
    const from = b * 10 + 1;
    return {
      label: L(`${b + 1}. paket · Deneme ${from}–${from + 9}`, `Pack ${b + 1} · Mocks ${from}–${from + 9}`),
      tiles: Array.from({ length: 10 }, (_, i) => {
        const local = from + i;
        const no = denemeNo(track, local);
        const free = isFreeDeneme(no);
        const state: TileState = !user ? "guest" : free || access.can("MOCK_EXAMS") ? "open" : "plan";
        const testRef = savedTestRef("deneme", no);
        return { local, title: denemeTitle(no, locale), href: startHref(no), free, released: released.has(local), state, testRef, saved: saved.has(testRef) };
      }),
    };
  });

  return (
    <main className="inner-page mx-auto w-full max-w-[1320px] px-4 py-14 sm:px-6 lg:px-8">
      <Link href="/denemeler" className="ghost-button -ml-4 mb-2">{L("← Tüm sınavlar", "← All exams")}</Link>
      <PageHero>
        <p className="eyebrow">{L("Denemeler", "Mocks")}</p>
        <h1 className="page-title">{L(`${track.name} online denemeleri`, `${TRACK_NAME_EN[track.slug] ?? track.name} online mocks`)}</h1>
        <p className="page-copy">{L("Her deneme gerçek sınavın soru tiplerini ve sırasını izler: 80 soru, 180 dakika. e-sınav ekranına benzer geri sayımla çöz, bitirdiğin anda puanını ve her sorunun çözümünü gör.", "Each mock follows the real exam’s question types and order: 80 questions, 180 minutes. Solve it with a countdown like the e-exam screen and see your score and every solution the moment you finish.")}</p>
        <div className="mt-5 flex flex-wrap gap-3 text-sm font-bold">
          <span className="inline-flex items-center gap-2 rounded-2xl border border-[color:var(--border)] px-4 py-2"><ListChecks size={16} aria-hidden="true" /> {L("80 soru · A–E", "80 questions · A–E")}</span>
          <span className="inline-flex items-center gap-2 rounded-2xl border border-[color:var(--border)] px-4 py-2"><Clock size={16} aria-hidden="true" /> {L("180 dakika", "180 minutes")}</span>
          <span className="inline-flex items-center gap-2 rounded-2xl border border-[color:var(--border)] px-4 py-2">{L(FREE_DENEME_COPY, FREE_DENEME_COPY_EN)}</span>
        </div>
      </PageHero>

      <nav aria-label={L("Sınav", "Exam")} className="mt-10 flex flex-wrap gap-2">
        {TRACKS.map((t) => (
          <Link
            key={t.slug}
            href={`/denemeler?sinav=${t.slug}`}
            scroll={false}
            aria-current={t.slug === track.slug ? "page" : undefined}
            className={`rounded-full border px-4 py-2 text-sm font-bold transition ${t.slug === track.slug ? "border-[color:var(--accent)] bg-[color:var(--accent)] text-[color:var(--on-accent)]" : "border-[color:var(--border)] bg-[color:var(--surface)] text-[color:var(--foreground)] hover:border-[color:var(--accent)]"}`}
          >
            {L(t.name, TRACK_NAME_EN[t.slug] ?? t.name)} ({releasedCount(t)})
          </Link>
        ))}
        {otherLibraries(L).map((l) => (
          <Link key={l.key} href={l.href} className="rounded-full border border-[color:var(--border)] bg-[color:var(--surface)] px-4 py-2 text-sm font-bold text-[color:var(--foreground)] transition hover:border-[color:var(--accent)]">
            {l.label}
          </Link>
        ))}
      </nav>

      <p className="mt-4 text-sm leading-6 text-[color:var(--muted)]">
        {track.family === "yds"
          ? L("Kelime, dil bilgisi, cloze, çeviri, okuma, diyalog ve paragraf soruları.", "Vocabulary, grammar, cloze, translation, reading, dialogue and paragraph questions.")
          : L("Okuma ve cloze metinleri bu alanın akademik konularından seçilir.", "Reading and cloze texts are chosen from this field’s academic topics.")}{" "}
        {!user
          ? L("Tüm denemeleri inceleyebilirsin; çözmeye başlamak için üye olman yeterli.", "You can look through every mock; just sign up to start solving.")
          : track.slug === "yds" && !access.can("MOCK_EXAMS")
            ? L("İlk deneme ücretsiz; diğerleri Deneme Sınavı planıyla açılır.", "The first mock is free; the others open with a mock exam plan.")
            : !access.can("MOCK_EXAMS")
              ? L("Bu denemeler Deneme Sınavı planlarına dahildir.", "These mocks are included in the mock exam plans.")
              : null}{" "}
        <Link href={`/exams/${track.examSlug}/denemeler`} className="font-bold underline">{L("Sınav sayfası", "Exam page")}</Link>
      </p>

      <PublicDenemeGrid batches={batches} signedIn={Boolean(user)} />

      <div className="mt-12" />
      <section className="panel mt-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="eyebrow">IELTS</p>
          <h2 className="mt-2 text-xl font-black text-[color:var(--foreground)]">{L("IELTS test kütüphanesi", "IELTS test library")}</h2>
          <p className="mt-2 text-sm leading-6 text-[color:var(--muted)]">{L("Bilgisayarda yapılan IELTS ekranının düzeninde Listening, Reading, Writing ve Speaking testleri.", "Listening, Reading, Writing and Speaking tests in the layout of the computer-delivered IELTS screen.")}</p>
        </div>
        <Link href="/ielts/testler" className="primary-button"><Timer size={16} aria-hidden="true" /> {L("Kütüphaneyi aç", "Open the library")}</Link>
      </section>

      <section className="panel mt-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="eyebrow">TOEFL iBT</p>
          <h2 className="mt-2 text-xl font-black text-[color:var(--foreground)]">{L("TOEFL iBT deneme kütüphanesi", "TOEFL iBT mock library")}</h2>
          <p className="mt-2 text-sm leading-6 text-[color:var(--muted)]">{L("2026 formatında adaptif Reading ve Listening, yeni Writing ve Speaking görevleriyle tam denemeler.", "Full mocks in the 2026 format, with adaptive Reading and Listening and the new Writing and Speaking tasks.")}</p>
        </div>
        <Link href="/toefl/testler" className="primary-button"><Timer size={16} aria-hidden="true" /> {L("Kütüphaneyi aç", "Open the library")}</Link>
      </section>
    </main>
  );
}
