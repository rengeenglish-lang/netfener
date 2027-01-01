import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { listPublicLevelExams } from "@/server/services/public-level-test.service";
import { examFamilyForCode } from "@/lib/diagnostics/exam-family";
import { EXAM_CARDS } from "@/lib/exam-picks";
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

const YOKDIL = ["YOKDIL_SOSYAL", "YOKDIL_SAGLIK", "YOKDIL_FEN"];

/** Free level tests: pick one and it opens straight away; every card says "Teste başla". */
export default async function PublicLevelTestsPage() {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const exams = await listPublicLevelExams().catch(() => []);
  const card = (code: string) => EXAM_CARDS.find((c) => c.key === code);
  const ORDER = ["IELTS", "TOEFL", "PTE", "YDS"];
  const single = exams.filter((e) => ORDER.includes(e.code)).sort((a, b) => ORDER.indexOf(a.code) - ORDER.indexOf(b.code));
  const yokdil = YOKDIL.map((code) => exams.find((e) => e.code === code)).filter((e): e is (typeof exams)[number] => Boolean(e));
  const about = (code: string) =>
    examFamilyForCode(code as Parameters<typeof examFamilyForCode>[0]) === "ACADEMIC_SKILLS"
      ? L("Akademik okuma · CEFR", "Academic reading · CEFR")
      : L("Kelime · gramer · çeviri · okuma", "Vocabulary · grammar · translation · reading");
  const startLabel = L("Teste başla", "Start the test");

  return (
    <main id="main-content" className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6">
      <p className="text-[11px] font-black uppercase tracking-[.16em] text-[color:var(--accent-strong)]">{L("Ücretsiz · üyelik gerekmez", "Free · no sign-up")}</p>
      <h1 className="mt-2 text-4xl font-black tracking-[-.02em] sm:text-5xl">{L("Seviyeni öğren.", "Find your level.")}</h1>
      <p className="mt-3 max-w-2xl text-base text-[color:var(--muted)] sm:text-lg">{L("Bir test seç, hemen başla. Sonucunu anında gör; istersen e-postana gönder.", "Pick a test and start right away. See your result at once; have it emailed to you if you like.")}</p>
      <ul className="mt-5 flex flex-wrap gap-2 text-sm font-black">
        {[L("Hesap açmadan", "No account needed"), L("10–20 dakika", "10–20 minutes"), L("Sonuç e-postana", "Result to your email")].map((p) => (
          <li key={p} className="inline-flex items-center gap-1.5 rounded-full border border-[color:var(--border)] bg-[color:var(--surface)] px-3.5 py-1.5"><Check size={14} aria-hidden="true" /> {p}</li>
        ))}
      </ul>

      <Link href="/seviye-testi/genel-ingilizce" className="group mt-8 flex flex-col gap-5 rounded-[26px] bg-gradient-to-br from-[#1d4ed8] to-[#0f2a6b] p-6 text-white shadow-[0_18px_40px_rgba(29,78,216,.25)] sm:flex-row sm:items-center sm:p-7">
        <span className="grid size-16 shrink-0 place-items-center rounded-[20px] bg-white/15 text-base font-black sm:size-[74px] sm:text-lg">A1–C2</span>
        <span className="min-w-0 flex-1">
          <span className="block text-2xl font-black">{L("Genel İngilizce Seviye Testi", "General English Level Test")}</span>
          <span className="mt-1 block text-[15px] opacity-90">{L("Hangi sınava girersen gir, başlamak için en iyi test: A1’den C2’ye zorlaşan sorular.", "Whatever exam you take, the best test to start with: questions that get harder from A1 to C2.")}</span>
          <span className="mt-3 flex flex-wrap gap-2 text-xs font-black">
            {[L("30 soru", "30 questions"), L("~10 dk", "~10 min"), "CEFR A1–C2"].map((m) => <span key={m} className="rounded-full bg-white/15 px-3 py-1">{m}</span>)}
          </span>
        </span>
        <span className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full bg-white px-6 py-3.5 text-base font-black text-[#1d4ed8] transition group-hover:translate-x-0.5">{startLabel} <ArrowRight size={18} aria-hidden="true" /></span>
      </Link>

      {exams.length ? (
        <section aria-labelledby="exam-tests-title">
          <div className="mb-3 mt-10 flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <h2 id="exam-tests-title" className="text-xl font-black">{L("Sınavına özel testler", "Tests for your exam")}</h2>
            <p className="text-sm text-[color:var(--muted)]">{L("Gerçek sınavın soru tipleriyle · ~20 dk", "With the real exam's question types · ~20 min")}</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {single.map((e) => {
              const colour = card(e.code)?.colour ?? "#2563eb";
              const name = e.code === "PTE" ? "PTE Academic" : e.name;
              return (
                <Link key={e.slug} href={`/seviye-testi/${e.slug}`} className="group flex flex-col gap-4 rounded-[22px] border border-[color:var(--border)] bg-[color:var(--surface)] p-5 shadow-[0_8px_22px_rgb(var(--shadow-rgb)/.05)] transition hover:-translate-y-0.5">
                  <span className="flex items-center gap-4">
                    <span className="grid size-14 shrink-0 place-items-center rounded-2xl text-sm font-black text-white" style={{ background: colour }}>{e.code === "PTE" ? "PTE" : e.name.split(" ")[0]}</span>
                    <span className="min-w-0"><span className="block text-lg font-black">{name}</span><span className="text-sm text-[color:var(--muted)]">{about(e.code)}</span></span>
                  </span>
                  <span className="mt-auto inline-flex items-center justify-center gap-1.5 rounded-2xl px-4 py-3 text-[15px] font-black text-white transition group-hover:brightness-95" style={{ background: colour }}>{startLabel} <ArrowRight size={17} aria-hidden="true" /></span>
                </Link>
              );
            })}
            {yokdil.length ? (
              <div className="flex flex-col gap-4 rounded-[22px] border border-[color:var(--border)] bg-[color:var(--surface)] p-5 shadow-[0_8px_22px_rgb(var(--shadow-rgb)/.05)] sm:col-span-2">
                <span className="flex items-center gap-4">
                  <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-[#5b4fe0] to-[#e94a8c] text-[11px] font-black text-white">YÖKDİL</span>
                  <span className="min-w-0"><span className="block text-lg font-black">YÖKDİL</span><span className="text-sm text-[color:var(--muted)]">{L("Alanını seç ve teste başla", "Pick your field and start the test")}</span></span>
                </span>
                <div className="mt-auto grid gap-2.5 sm:grid-cols-3">
                  {yokdil.map((e, i) => {
                    const c = card(e.code);
                    const colour = c?.colour ?? "#5b4fe0";
                    const field = (locale === "en" ? c?.nameEn : c?.name)?.replace(/^YÖKDİL\s*/, "") ?? e.name;
                    return (
                      <Link key={e.slug} href={`/seviye-testi/${e.slug}`} className="flex flex-col items-center justify-center rounded-2xl border-2 px-3 py-2.5 text-center transition hover:brightness-95" style={i === 0 ? { background: colour, borderColor: colour, color: "#fff" } : { borderColor: colour, color: colour }}>
                        <span className="text-[15px] font-black">{field}</span>
                        <span className="text-xs font-black opacity-90">{startLabel} →</span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            ) : null}
          </div>
        </section>
      ) : null}

      <p className="mt-8 text-xs leading-5 text-[color:var(--muted)]">{L("Bu testler kısa tahminlerdir; resmî sınav puanı veya sertifika değildir. Cambridge (ESOL) seviye denemeleri üyelere açıktır.", "These tests are short estimates, not official exam scores or certificates. Cambridge (ESOL) level mocks are open to members.")}</p>
    </main>
  );
}
