import Link from "next/link";
import type { DiagnosticSeverity } from "@/lib/generated/prisma/enums";
import type { TopicRecommendations } from "@/lib/diagnostics/recommendations";
import { startMasteryCheckAction } from "@/app/actions/diagnostic-attempt";
import { SeverityBadge } from "@/components/diagnostics/SeverityBadge";
import { RecommendationList } from "@/components/diagnostics/RecommendationList";
import { formatStudyMinutes, recommendedMinutes } from "@/lib/diagnostics/skill-analysis";
import type { SkillRow } from "@/server/services/skill-analysis.service";
import { intlLocale, t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function ResultsSummary({
  examName,
  targetScoreRaw,
  targetDate,
  topicResults,
  topPriority,
  recommendationsByTopic,
  kind = "FULL_DIAGNOSTIC",
  mockSetNumber,
  overall,
  cefr,
  skills,
}: {
  examName: string;
  targetScoreRaw: string;
  targetDate: string | null;
  topicResults: { topicId: string; topic: { name: string; estimatedMinutes: number | null }; accuracy: number; severity: DiagnosticSeverity }[];
  topPriority: { topicId: string; topic: { name: string; description: string | null } } | null;
  recommendationsByTopic: Map<string, TopicRecommendations>;
  kind?: "FULL_DIAGNOSTIC" | "MOCK_EXAM";
  mockSetNumber?: number | null;
  overall?: { total: number; correct: number; incorrect: number; pendingReview: number; unanswered: number; percentage: number };
  /** Indicative CEFR band — only for IELTS/TOEFL/PTE level tests. */
  cefr?: string | null;
  /** Beceri Analizi columns per topic: Konu Anlatımı link, questions solved, reading time. */
  skills?: Map<string, SkillRow>;
}) {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const isMockExam = kind === "MOCK_EXAM";
  return (
    <div className="space-y-8">
      <header className="text-center">
        <p className="eyebrow">{isMockExam ? (locale === "en" ? `Your mock${mockSetNumber ? ` ${mockSetNumber}` : ""} result` : `Deneme${mockSetNumber ? ` ${mockSetNumber}` : ""} Sonucun`) : L("Seviye Tespit Sonucun", "Your placement result")}</p>
        <h1 className="page-title">{examName}{targetScoreRaw !== "—" ? ` · ${L("Hedef", "Target")}: ${targetScoreRaw}` : ""}</h1>
        {targetDate ? <p className="page-copy mt-2">{L("Hedef tarih", "Target date")}: {new Date(targetDate).toLocaleDateString(intlLocale(locale))}</p> : null}
        <p className="mt-3 text-xs font-semibold uppercase tracking-wide text-[color:var(--muted)]">{L("Bu sonuçlar tahmini seviyeni gösterir, resmi sınav puanı değildir.", "These results show your estimated level; they are not an official exam score.")}</p>
      </header>

      {!isMockExam && overall ? (
        <section className="dashboard-panel text-center">
          {cefr ? (
            <>
              <p className="text-xs font-bold uppercase tracking-wide text-[color:var(--muted)]">{L("Tahmini CEFR seviyen", "Your estimated CEFR level")}</p>
              <p className="mt-1 text-5xl font-black text-[color:var(--brand)]">{cefr}</p>
            </>
          ) : (
            <p className="text-5xl font-black text-[color:var(--foreground)]">%{overall.percentage}</p>
          )}
          <p className="mt-2 text-sm font-semibold text-[color:var(--muted)]">
            %{overall.percentage} {L("başarı", "score")} · {overall.correct} {L("doğru", "correct")} · {overall.incorrect} {L("yanlış", "wrong")} · {overall.unanswered} {L("boş", "blank")} · {overall.total} {L("soru", "questions")}
          </p>
        </section>
      ) : null}

      {isMockExam && overall ? (
        <section className="dashboard-panel text-center">
          <p className="text-5xl font-black text-[color:var(--foreground)]">%{overall.percentage}</p>
          <p className="mt-2 text-sm font-semibold text-[color:var(--muted)]">
            {overall.correct} {L("doğru", "correct")} · {overall.incorrect} {L("yanlış", "wrong")}
            {overall.pendingReview ? ` · ${overall.pendingReview} ${L("inceleniyor", "under review")}` : ""} · {overall.unanswered} {L("boş", "blank")} · {overall.total} {L("soru", "questions")}
          </p>
        </section>
      ) : null}

      {topPriority ? (
        <section className="dashboard-panel space-y-4 border-2 border-[color:var(--brand)]">
          <p className="eyebrow">{L("İlk Olarak Buradan Başlamalısın", "Start here first")}</p>
          <h2 className="text-2xl font-extrabold text-[color:var(--foreground)]">{topPriority.topic.name}</h2>
          {topPriority.topic.description ? <p className="text-sm leading-7 text-[color:var(--muted)]">{topPriority.topic.description}</p> : null}
          <RecommendationList recs={recommendationsByTopic.get(topPriority.topicId)} />
          <form action={startMasteryCheckAction.bind(null, topPriority.topicId)}>
            <button type="submit" className="primary-button">{L("Konuya Başla", "Start the topic")}</button>
          </form>
        </section>
      ) : topicResults.every((r) => r.severity === "STRONG") ? (
        <p className="text-center text-sm font-semibold text-[color:var(--success)]">{L("Tebrikler — belirgin bir zayıf noktan görünmüyor!", "Well done — no clear weak spots!")}</p>
      ) : null}

      <section className="dashboard-panel" aria-labelledby="skill-analysis">
        <h2 id="skill-analysis" className="section-title !text-lg">{L("Beceri Analizi", "Skill analysis")}</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="dashboard-table skill-table">
            <thead>
              <tr>
                <th scope="col">{L("Beceri Analizi", "Skill analysis")}</th>
                <th scope="col">{L("Önerilen çalışma süresi", "Recommended study time")}</th>
                <th scope="col">{L("Kendimi test ettim", "Tested myself")}</th>
                <th scope="col">{L("Çalıştığım süre", "Time studied")}</th>
              </tr>
            </thead>
            <tbody>
              {topicResults.map((r) => {
                const skill = skills?.get(r.topicId);
                const recommended = recommendedMinutes(r.topic.estimatedMinutes, r.severity);
                const studied = skill?.studiedMinutes ?? 0;
                const progress = recommended ? Math.min(100, Math.round((studied / recommended) * 100)) : 0;
                return (
                  <tr key={r.topicId}>
                    <th scope="row" className="text-left">
                      {skill?.lessonHref ? (
                        <Link href={skill.lessonHref} className="font-bold text-[color:var(--accent)] hover:underline" title={skill.lessonLabel ? `${L("Konu anlatımı", "Topic lesson")}: ${skill.lessonLabel}` : undefined}>
                          {r.topic.name} <span aria-hidden="true">→</span>
                        </Link>
                      ) : (
                        <span className="font-bold text-[color:var(--foreground)]">{r.topic.name}</span>
                      )}
                      <span className="mt-1 flex flex-wrap items-center gap-2 font-normal">
                        <span className="text-xs font-semibold text-[color:var(--muted)]">%{Math.round(r.accuracy * 100)}</span>
                        <SeverityBadge severity={r.severity} />
                      </span>
                    </th>
                    <td data-label={L("Önerilen çalışma süresi", "Recommended study time")} className="whitespace-nowrap font-semibold">{recommended ? formatStudyMinutes(recommended, locale) : "—"}</td>
                    <td data-label={L("Kendimi test ettim", "Tested myself")} className="whitespace-nowrap">
                      <span className="font-semibold">{skill?.questionsSolved ?? 0} {L("soru", "questions")}</span>
                      {skill?.questionsSolved ? <span className="block text-xs text-[color:var(--muted)]">{skill.questionsCorrect} {L("doğru", "correct")}</span> : null}
                    </td>
                    <td data-label={L("Çalıştığım süre", "Time studied")} className="whitespace-nowrap">
                      <span className="font-semibold">{formatStudyMinutes(studied, locale)}</span>
                      {recommended ? (
                        <span className="mt-1 block h-1.5 w-24 overflow-hidden rounded-full bg-[color:var(--border)]" role="img" aria-label={locale === "en" ? `${progress}% of the recommended time` : `Önerilen sürenin %${progress}'i`}>
                          <span className="block h-full rounded-full bg-[color:var(--accent)]" style={{ width: `${progress}%` }} />
                        </span>
                      ) : null}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs leading-5 text-[color:var(--muted)]">
          {locale === "en" ? <>Click a skill name to open its topic lesson. <strong>Tested myself</strong>: every question you solved on the site for this skill.{" "}<strong>Time studied</strong>: the time you actively spent with this skill&apos;s topic lesson open (time with the tab in the background or long idle periods is not counted).</> : <>Beceri adına tıklayınca ilgili konu anlatımı açılır. <strong>{L("Kendimi test ettim", "Tested myself")}</strong>: sitede bu beceriden çözdüğün tüm sorular.{" "}<strong>{L("Çalıştığım süre", "Time studied")}</strong>: bu becerinin konu anlatımı açıkken aktif olarak geçirdiğin süre (sekme arka plandayken veya uzun süre hareketsiz kaldığında sayılmaz).</>}
        </p>
      </section>

      <div className="text-center">
        <Link href="/dashboard/plan" className="ghost-button">{L("Tüm Hazırlık Planını Gör", "See the full study plan")}</Link>
      </div>
    </div>
  );
}
