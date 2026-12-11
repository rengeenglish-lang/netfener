import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, PenLine } from "lucide-react";
import { getAuthContext } from "@/server/auth/context";
import { getActiveGoal } from "@/server/services/diagnostic-goals.service";
import { getWritingAllowance, listWritingFeedback, writingFeedbackConfigured } from "@/server/services/writing-feedback.service";
import { WritingFeedbackForm } from "@/components/writing/WritingFeedbackForm";
import { isWritingKind, writingKind, type WritingKindKey } from "@/lib/writing-feedback";
import { intlLocale, t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return { title: t(locale, "Yazma ve Çeviri Geri Bildirimi", "Writing and Translation Feedback") };
}
// Grading runs inside the form's server action; Haiku usually answers in well under a minute.
export const maxDuration = 120;

const DEFAULT_KIND: Record<string, WritingKindKey> = {
  IELTS: "IELTS_TASK2",
  TOEFL: "TOEFL_DISCUSSION",
  PTE: "PTE_ESSAY",
  YDS: "TRANSLATION_EN_TR",
  YOKDIL_SOSYAL: "TRANSLATION_EN_TR",
  YOKDIL_SAGLIK: "TRANSLATION_EN_TR",
  YOKDIL_FEN: "TRANSLATION_EN_TR",
};

export default async function WritingFeedbackPage() {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const user = await getAuthContext();
  if (!user) return null;
  const [goal, allowance, history] = await Promise.all([getActiveGoal(user.id), getWritingAllowance(user), listWritingFeedback(user.id)]);
  const defaultKind = (goal?.examType.code && DEFAULT_KIND[goal.examType.code]) || "IELTS_TASK2";

  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6">
      <p className="eyebrow">Yapay zekâ destekli</p>
      <h1 className="page-title">{L("Yazma ve Çeviri Geri Bildirimi", "Writing and Translation Feedback")}</h1>
      <p className="page-copy">
        {L("IELTS, TOEFL veya PTE yazma cevabını ya da YDS/YÖKDİL çeviri denemeni yapıştır. Tahmini puanını, kriter kriter yorumları, hatalarının düzeltilmiş hâlini ve Türkçe açıklamalarını saniyeler içinde gör.", "Paste your IELTS, TOEFL or PTE writing answer, or your YDS/YÖKDİL translation attempt. See your estimated score, criterion-by-criterion comments, corrected mistakes and explanations in Turkish within seconds.")}
      </p>
      <p className="mt-3 text-xs leading-5 text-[color:var(--muted)]">
        {L("Puanlar yapay zekâ tarafından verilen tahminlerdir; resmî sınav sonucu değildir. Metnin yalnızca değerlendirme için kullanılır ve hesabında saklanır.", "Scores are AI estimates, not official exam results. Your text is used only for the assessment and is stored in your account.")}
      </p>

      {writingFeedbackConfigured() ? (
        <WritingFeedbackForm defaultKind={defaultKind} remaining={allowance.remaining} unlimited={allowance.unlimited} />
      ) : (
        <div className="learning-empty mt-6">
          <p className="font-bold">{L("Yazma geri bildirimi şu anda kullanılamıyor.", "Writing feedback isn't available right now.")}</p>
          <p className="mx-auto mt-2 max-w-md text-sm text-[color:var(--muted)]">{L("Kısa süre içinde yeniden açılacak.", "It will be back shortly.")}</p>
        </div>
      )}

      {!allowance.unlimited ? (
        <p className="mt-3 text-sm text-[color:var(--muted)]">
          {allowance.limit > 0 ? L(`Aylık hakkın: ${allowance.limit} değerlendirme (bu ay ${allowance.used} kullandın).`, `Your monthly allowance: ${allowance.limit} assessments (you used ${allowance.used} this month).`) : L("Yazma kontrolü planına dahil değil: Pro planında ayda 2, Premium planında sınırsız.", "Writing checks aren't in your plan: Pro has 2 a month, Premium is unlimited.")} {L("Daha fazlası için", "For more,")}{" "}
          <Link href="/planlar" className="font-bold text-[color:var(--accent-strong)] underline">{L("planlara göz at", "see the plans")}</Link>.
        </p>
      ) : null}

      <section className="mt-10">
        <h2 className="section-title">{L("Geçmiş değerlendirmelerin", "Your past assessments")}</h2>
        {history.length === 0 ? (
          <p className="mt-3 text-sm text-[color:var(--muted)]">{L("Henüz bir değerlendirme yok. İlk cevabını yukarıdan gönder.", "No assessments yet. Send your first answer above.")}</p>
        ) : (
          <ul className="mt-4 space-y-3">
            {history.map((h) => {
              const kind = isWritingKind(h.kind) ? writingKind(h.kind, locale) : null;
              const score = h.status === "DONE" && h.result && typeof h.result === "object" && "overallScore" in h.result ? (h.result as { overallScore: number }).overallScore : null;
              return (
                <li key={h.id}>
                  <Link href={`/dashboard/yazma-geri-bildirim/${h.id}`} className="dashboard-panel flex items-center gap-4 !p-4 transition hover:border-[color:var(--accent)]">
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[color:var(--brand-soft)] text-[color:var(--accent-strong)]"><PenLine size={18} aria-hidden="true" /></span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-bold">{kind?.name ?? h.kind}</span>
                      <span className="block truncate text-sm text-[color:var(--muted)]">{h.answer.slice(0, 90)}</span>
                    </span>
                    <span className="shrink-0 text-right text-sm">
                      {score !== null ? <span className="block text-lg font-extrabold text-[color:var(--accent-strong)]">{score}</span> : <span className="block font-bold text-[color:var(--muted)]">{h.status === "FAILED" ? L("Tamamlanamadı", "Couldn't finish") : L("Bekliyor", "Pending")}</span>}
                      <span className="block text-xs text-[color:var(--muted)]">{h.createdAt.toLocaleDateString(intlLocale(locale), { day: "numeric", month: "short" })}</span>
                    </span>
                    <ChevronRight size={18} className="shrink-0 text-[color:var(--muted)]" aria-hidden="true" />
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </main>
  );
}
