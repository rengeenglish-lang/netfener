import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getAuthContext } from "@/server/auth/context";
import { getPlanAccess, remainingMockExamStarts } from "@/server/services/plans.service";
import { findOpenAttempt } from "@/server/services/online-deneme.service";
import { startOnlineDenemeAction } from "@/app/actions/online-deneme";
import { hasDeneme, releasedCount } from "@/lib/online-denemeler/catalog";
import { TRACK_NAME_EN, denemeTitle, isFreeDeneme, listHref, splitDenemeNo } from "@/lib/online-denemeler/tracks";
import { ModePicker } from "@/components/online-deneme/ModePicker";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

function minutesUntil(deadline: Date) {
  return Math.max(0, Math.floor((deadline.getTime() - Date.now()) / 60_000));
}

export async function generateMetadata({ params }: { params: Promise<{ no: string }> }): Promise<Metadata> {
  const { no } = await params;
  return { title: denemeTitle(Number(no) || 0, await getLocale()) };
}

export default async function DenemeStartPage({ params }: { params: Promise<{ no: string }> }) {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const { no: raw } = await params;
  const no = Number(raw);
  const split = splitDenemeNo(no);
  if (!split || !hasDeneme(no)) notFound();
  const { track, local } = split;
  const user = await getAuthContext();
  if (!user) return null;

  const access = await getPlanAccess(user);
  const free = isFreeDeneme(no);
  const [open, remaining] = await Promise.all([findOpenAttempt(user.id, no), free ? Promise.resolve(null) : access.can("MOCK_EXAMS") ? remainingMockExamStarts(user.id, access) : Promise.resolve(0)]);
  const minutesLeft = open ? minutesUntil(open.deadlineAt) : null;
  const blocked = !free && (!access.can("MOCK_EXAMS") || (!open && remaining !== null && remaining <= 0));

  return (
    <main className="mx-auto w-full max-w-5xl space-y-7 px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href={listHref(track)} className="text-sm font-bold text-[color:var(--accent-strong)]">{L("← Deneme listesi", "← Mock list")}</Link>
        <span className="text-sm font-bold text-[color:var(--muted)]">{locale === "en" ? `Online ${TRACK_NAME_EN[track.slug] ?? track.name} Mock` : `Online ${track.name} Denemesi`} · {local} / {releasedCount(track)}</span>
      </div>

      <section className="flex flex-wrap items-end justify-between gap-6 rounded-3xl bg-[color:var(--night)] p-8 text-white sm:p-10">
        <div className="min-w-0">
          <p className="text-xs font-extrabold tracking-[0.22em] text-white/70">{track.short.toLocaleUpperCase("tr")} · {L("TAM DENEME", "FULL MOCK")}</p>
          <h1 className="mt-2 font-serif text-5xl font-semibold">{L("Deneme", "Mock")} {local}</h1>
          <p className="mt-2 text-white/80">{L("80 soru · 180 dakika · Her doğru 1,25 puan, yanlış götürmez", "80 questions · 180 minutes · 1.25 points per correct answer, no penalty for wrong ones")}</p>
        </div>
        <div className="flex flex-wrap gap-3">
          {[
            ["80", L("soru", "questions")],
            [L("180 dk", "180 min"), L("tek oturum", "one sitting")],
            [L("Anında", "Instant"), L("puan ve çözümler", "score and solutions")],
          ].map(([big, small]) => (
            <div key={small} className="min-w-28 rounded-2xl border border-white/20 px-5 py-3">
              <p className="text-2xl font-black">{big}</p>
              <p className="text-xs text-white/70">{small}</p>
            </div>
          ))}
        </div>
      </section>

      <form action={startOnlineDenemeAction} className="space-y-7">
        <input type="hidden" name="denemeNo" value={no} />
        <ModePicker initial={open?.mode ?? "KLASIK"} />

        <div className="rounded-2xl border border-[color:var(--gold)] bg-[color:var(--gold-soft)] p-5 text-sm leading-7 text-[color:var(--foreground)]">
          <p className="font-extrabold">{L("Başlamadan önce", "Before you start")}</p>
          <ul className="mt-1 list-disc pl-5">
            <li>{L("Süre başladığında durdurulamaz. Sayfayı kapatsan da sayaç sunucuda işlemeye devam eder.", "Once the timer starts it can't be paused. Even if you close the page, the timer keeps running on the server.")}</li>
            <li>{L("180 dakika dolduğunda deneme kilitlenir: o ana kadar işaretlediğin cevaplar puanlanır, yeni cevap verilemez.", "When 180 minutes are up the mock locks: the answers you marked until then are scored and no new answers can be given.")}</li>
            <li>{L("Her cevap işaretlediğin anda kaydedilir. Puanın ve her sorunun çözümü bitirdiğin anda açılır.", "Each answer is saved as soon as you mark it. Your score and every solution open as soon as you finish.")}</li>
          </ul>
        </div>

        {blocked ? (
          <div className="dashboard-panel flex flex-wrap items-center justify-between gap-4">
            <p className="page-copy">
              {access.can("MOCK_EXAMS") ? L("Bu plan dönemindeki deneme hakkının tamamını kullandın.", "You have used all the mocks in this plan period.") : L("İlk deneme ücretsiz; diğer denemeler Deneme Sınavı planlarına dahildir.", "The first mock is free; the others are included in the Mock Exam plans.")}
            </p>
            <Link href="/dashboard/mock-exam#planlar" className="primary-button">{L("Planları gör", "See plans")}</Link>
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-4">
            <button type="submit" className="primary-button px-7 py-4 text-base">
              {open ? L("Denemeye devam et", "Continue the mock") : L("Denemeyi başlat", "Start the mock")}
            </button>
            <span className="text-sm text-[color:var(--muted)]">
              {open
                ? L(`Bu denemede ${minutesLeft} dakikan kaldı.`, `You have ${minutesLeft} minutes left in this mock.`)
                : remaining !== null
                  ? L(`Başlattığın anda 180:00 geri sayımı başlar. Bu dönemde ${remaining} deneme hakkın var.`, `The 180:00 countdown starts as soon as you begin. You have ${remaining} mocks left this period.`)
                  : L("Başlattığın anda 180:00 geri sayımı başlar.", "The 180:00 countdown starts as soon as you begin.")}
            </span>
          </div>
        )}
      </form>
    </main>
  );
}
