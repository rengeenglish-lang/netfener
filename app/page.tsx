import type { Metadata } from "next";
import { auth } from "@/auth";
import { MaterialsHome } from "@/components/marketing/MaterialsHome";
import { getHomeStats } from "@/server/services/home-stats.service";
import { listPublishedSiteReviews } from "@/server/services/site-reviews.service";
import { FREE_WORD_LIST_SLUGS, getFreeWordList } from "@/lib/free-word-lists";
import { getLocale } from "@/lib/i18n-server";
import { t } from "@/lib/i18n";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return {
    title: { absolute: t(locale, "Netfener — IELTS, TOEFL, PTE, YDS ve YÖKDİL Hazırlık Platformu", "Netfener — IELTS, TOEFL, PTE, YDS and YÖKDİL Preparation Platform") },
    description: t(locale, "IELTS, TOEFL, PTE, YDS ve YÖKDİL için konu anlatımları, deneme sınavları, seviye tespit, canlı grup dersleri ve çalışma materyalleri tek platformda.", "Lessons, mock exams, level tests, live group lessons and study materials for IELTS, TOEFL, PTE, YDS and YÖKDİL on one platform."),
  };
}

export default async function HomePage() {
  const locale = await getLocale();
  // Only real, approved reviews are shown (featured first); three fill one row of the grid.
  const [reviews, session, stats] = await Promise.all([
    listPublishedSiteReviews(3),
    auth(),
    getHomeStats(),
  ]);
  const freeLists = FREE_WORD_LIST_SLUGS.flatMap((slug) => {
    const list = getFreeWordList(slug);
    return list ? [{ slug, title: list.title, exam: list.exam, description: list.description, words: list.sections.reduce((n, s) => n + s.entries.length, 0) }] : [];
  });
  return (
    <MaterialsHome
      freeLists={freeLists}
      reviews={reviews}
      isSignedIn={Boolean(session?.user)}
      stats={stats}
      locale={locale}
    />
  );
}
