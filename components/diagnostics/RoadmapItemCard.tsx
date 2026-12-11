import { startRoadmapItemAction, startMasteryCheckAction } from "@/app/actions/diagnostic-attempt";
import { SeverityBadge } from "@/components/diagnostics/SeverityBadge";
import { RecommendationList } from "@/components/diagnostics/RecommendationList";
import type { TopicRecommendations } from "@/lib/diagnostics/recommendations";
import type { DiagnosticSeverity, RoadmapItemStatus } from "@/lib/generated/prisma/enums";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

const STATUS_LABEL_EN: Record<RoadmapItemStatus, string> = { NOT_STARTED: "Not started", IN_PROGRESS: "In progress", MASTERY_CHECK_REQUIRED: "A little more practice needed", COMPLETED: "Completed" };

const STATUS_LABEL: Record<RoadmapItemStatus, string> = {
  NOT_STARTED: "Başlanmadı",
  IN_PROGRESS: "Devam Ediyor",
  MASTERY_CHECK_REQUIRED: "Biraz Daha Pratik Gerekli",
  COMPLETED: "Tamamlandı",
};

export async function RoadmapItemCard({
  item,
  recs,
}: {
  item: { id: string; topicId: string; priorityRank: number; status: RoadmapItemStatus; severityAtCreation: DiagnosticSeverity; topic: { name: string; description: string | null } };
  recs: TopicRecommendations | undefined;
}) {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  return (
    <details className="dashboard-panel" open={item.status === "IN_PROGRESS" || item.status === "MASTERY_CHECK_REQUIRED"}>
      <summary className="flex cursor-pointer flex-wrap items-center justify-between gap-3">
        <span className="font-bold text-[color:var(--foreground)]">
          {item.priorityRank}. {item.topic.name}
        </span>
        <span className="flex items-center gap-2">
          <SeverityBadge severity={item.severityAtCreation} />
          <span className="text-xs font-bold text-[color:var(--muted)]">{(locale === "en" ? STATUS_LABEL_EN : STATUS_LABEL)[item.status]}</span>
        </span>
      </summary>
      <div className="mt-4 space-y-4 border-t border-[color:var(--border)] pt-4">
        {item.topic.description ? <p className="text-sm leading-7 text-[color:var(--muted)]">{item.topic.description}</p> : null}
        <RecommendationList recs={recs} />
        {item.status === "NOT_STARTED" ? (
          <form action={startRoadmapItemAction.bind(null, item.id)}>
            <button type="submit" className="primary-button">{L("Çalışmaya Başla", "Start studying")}</button>
          </form>
        ) : item.status === "IN_PROGRESS" || item.status === "MASTERY_CHECK_REQUIRED" ? (
          <>
            {item.status === "MASTERY_CHECK_REQUIRED" ? (
              <p className="text-sm font-semibold text-[color:var(--warning)]">{L("Bu konuda biraz daha pratiğe ihtiyacın var. Yukarıdaki kaynaklarla tekrar çalış, sonra tekrar dene.", "You need a little more practice on this topic. Study again with the resources above, then try again.")}</p>
            ) : null}
            <form action={startMasteryCheckAction.bind(null, item.topicId)}>
              <button type="submit" className="secondary-button">{L("Konu Kontrolünü Başlat", "Start the topic check")}</button>
            </form>
          </>
        ) : (
          <p className="text-sm font-bold text-[color:var(--success)]">{L("✓ Bu konuyu tamamladın.", "✓ You completed this topic.")}</p>
        )}
      </div>
    </details>
  );
}
