import type { Metadata } from "next";
import { getPracticePageData } from "@/lib/daily-practice/library.server";
import DailyPractice from "@/components/daily-practice/DailyPractice";
import type { PracticeLevel } from "@/lib/daily-practice/content";
import { getTodayKey, resolvePracticeDate } from "@/lib/daily-practice/schedule";
import { getAuthContext } from "@/server/auth/context";
import { getLocale } from "@/lib/i18n-server";
import { t } from "@/lib/i18n";

const LEVELS = ["A1", "A2", "B1", "B2", "C1", "C2"];

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return {
    title: t(locale, "İngilizce Pratik", "English Practice"),
    description: t(locale, "A1'den C2'ye hikâyeler, dil bilgisi, kelime, okuma, konuşma, yazma ve kelime oyunlarıyla İngilizce pratik yap.", "Build English skills from A1 to C2 with stories, grammar, vocabulary, reading, speaking, writing and word games."),
  };
}

/** İngilizce pratik stüdyosu (members only, like every study service; see proxy.ts). Progress is saved in the browser and the account. */
export default async function EnglishPracticePage({ searchParams }: { searchParams: Promise<{ date?: string; level?: string }> }) {
  const [query, user, locale] = await Promise.all([searchParams, getAuthContext(), getLocale()]);
  const today = getTodayKey();
  const date = resolvePracticeDate(query.date, today);
  const initialLevel = (LEVELS.includes(query.level ?? "") ? query.level : "A2") as PracticeLevel;
  const userId = user?.id ?? "guest";
  return (
    <main className="inner-page mx-auto w-full max-w-[1320px] px-4 py-10 sm:px-6 lg:px-8">
      <DailyPractice library={getPracticePageData(initialLevel, date, "home")} key={`${userId}:${date}:${initialLevel}:home`} locale={locale} userId={userId} today={today} date={date} initialLevel={initialLevel} activity="home" />
    </main>
  );
}
