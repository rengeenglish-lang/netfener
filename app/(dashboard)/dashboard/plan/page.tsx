import type { Metadata } from "next";
import Link from "next/link";
import { getAuthContext } from "@/server/auth/context";
import { db } from "@/server/db";
import { getActiveGoal } from "@/server/services/diagnostic-goals.service";
import { getRoadmap } from "@/server/services/study-roadmap.service";
import { recommendationsForTopics } from "@/lib/diagnostics/recommendations";
import { RoadmapItemCard } from "@/components/diagnostics/RoadmapItemCard";
import { TopicHistoryList, type TopicHistoryEntry } from "@/components/diagnostics/TopicHistoryList";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return { title: t(locale, "Hazırlık Planım", "My Study Plan") };
}

export default async function StudyPlanPage() {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const user = await getAuthContext();
  if (!user) return null;

  const goal = await getActiveGoal(user.id);
  if (!goal) {
    return (
      <main className="mx-auto w-full max-w-2xl px-4 py-14 text-center sm:px-6">
        <p className="page-copy">{L("Henüz bir hedefin yok.", "You don't have a goal yet.")}</p>
        <Link href="/seviye-tespit/hedef" className="primary-button mx-auto mt-5 inline-flex">Hedefini Belirle</Link>
      </main>
    );
  }

  const roadmap = await getRoadmap(user.id, goal.id);
  const recommendations = await recommendationsForTopics(user.id, roadmap.map((r) => r.topicId), goal.examTypeId);
  const recsByTopic = new Map(recommendations.map((r) => [r.topicId, r]));

  const historyRows = await db.diagnosticTopicResult.findMany({
    where: { userId: user.id },
    include: { topic: true },
    orderBy: { createdAt: "asc" },
  });
  const historyByTopic = new Map<string, TopicHistoryEntry>();
  for (const row of historyRows) {
    const entry = historyByTopic.get(row.topic.name) ?? { topicName: row.topic.name, points: [] };
    entry.points.push({ date: row.createdAt.toISOString(), accuracy: row.accuracy });
    historyByTopic.set(row.topic.name, entry);
  }

  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6">
      <div className="mb-8">
        <p className="eyebrow">{L("Sana Özel Hazırlık Planı", "Your personal study plan")}</p>
        <h1 className="page-title">{locale === "en" ? `Your ${goal.examType.name} study plan` : `${goal.examType.name} Hazırlık Planın`}</h1>
      </div>

      {roadmap.length === 0 ? (
        <p className="page-copy">{L("Belirgin bir eksiğin görünmüyor — mevcut kaynaklarla çalışmaya devam edebilirsin.", "No clear gaps — you can keep studying with the current resources.")}</p>
      ) : (
        <div className="space-y-3">
          {roadmap.map((item) => (
            <RoadmapItemCard key={item.id} item={item} recs={recsByTopic.get(item.topicId)} />
          ))}
        </div>
      )}

      <section className="dashboard-panel mt-10">
        <h2 className="section-title !text-lg">{L("Gelişim Geçmişin", "Your progress history")}</h2>
        <div className="mt-4">
          <TopicHistoryList entries={[...historyByTopic.values()]} />
        </div>
      </section>
    </main>
  );
}
