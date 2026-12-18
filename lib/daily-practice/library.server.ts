import "server-only";

import { practiceLessons, type PracticeLevel } from "./content";
import { grammarLessons, vocabularyLessons, writingTasks, speakingTasks, readingLessons, learningContentCounts } from "./curriculum";
import { practiceGuides } from "./guides";
import { getLessonIndex } from "./schedule";
import type { PracticeLibraryData } from "./learning-types";

/** Keep other levels and daily variants out of the client module graph. */
export function getPracticePageData(level: PracticeLevel, date: string, activity?: string): PracticeLibraryData {
  // The big lists only travel to the pages that show them; counts and guides go everywhere.
  const needs = (...activities: string[]) => activity === undefined || activities.includes(activity);
  const { levels, ...summary } = practiceLessons[getLessonIndex(date, practiceLessons.length)];
  return {
    grammar: needs("grammar") ? grammarLessons[level] : [], vocabulary: needs("vocabulary", "word-games") ? vocabularyLessons[level] : [],
    writing: writingTasks[level], speaking: speakingTasks[level],
    reading: needs("reading") ? readingLessons[level] : [], guides: practiceGuides[level],
    counts: learningContentCounts[level], dailyLesson: { ...summary, content: levels[level] },
    dailyStories: practiceLessons.map(({ id, title, topic, description }) => ({ id, title, topic, description })),
  };
}
