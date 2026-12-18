import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { getPracticePageData } from "@/lib/daily-practice/library.server";
import DailyPractice from "@/components/daily-practice/DailyPractice";
import type { PracticeLevel } from "@/lib/daily-practice/content";
import { getTodayKey, resolvePracticeDate } from "@/lib/daily-practice/schedule";
import { getAuthContext } from "@/server/auth/context";
import { getLocale } from "@/lib/i18n-server";
import { t } from "@/lib/i18n";

const LEVELS = ["A1", "A2", "B1", "B2", "C1", "C2"];
const activities = ["story", "quiz", "speaking", "archive", "grammar", "vocabulary", "reading", "writing", "word-games", "cefr", "daily-speaking"] as const;
type PracticeActivity = (typeof activities)[number];

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return { title: t(locale, "İngilizce Pratik", "English Practice") };
}

export default async function EnglishPracticeActivityPage({ params, searchParams }: { params: Promise<{ activity: string }>; searchParams: Promise<{ date?: string; level?: string; lesson?: string }> }) {
  const [{ activity }, query, user, locale] = await Promise.all([params, searchParams, getAuthContext(), getLocale()]);
  const today = getTodayKey();
  const date = resolvePracticeDate(query.date, today);
  const initialLevel = (LEVELS.includes(query.level ?? "") ? query.level : "A2") as PracticeLevel;
  if (activity === "listening") redirect(`/ingilizce-pratik?level=${initialLevel}${date !== today ? `&date=${date}` : ""}`);
  if (!activities.includes(activity as PracticeActivity)) notFound();
  const initialLesson = typeof query.lesson === "string" && /^[a-zA-Z0-9_-]{1,120}$/.test(query.lesson) ? query.lesson : undefined;
  const userId = user?.id ?? "guest";
  return (
    <main className="inner-page mx-auto w-full max-w-[1320px] px-4 py-10 sm:px-6 lg:px-8">
      <DailyPractice library={getPracticePageData(initialLevel, date, activity)} initialLesson={initialLesson} key={`${userId}:${date}:${initialLevel}:${activity}:${initialLesson || "index"}`} locale={locale} userId={userId} today={today} date={date} initialLevel={initialLevel} activity={activity as PracticeActivity} />
    </main>
  );
}
