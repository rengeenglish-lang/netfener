import "server-only";

import { practiceLessons, type PracticeLevel } from "./content";
import { grammarLessons, vocabularyLessons, writingTasks, speakingTasks, readingLessons, learningContentCounts } from "./curriculum";
import { practiceGuides } from "./guides";
import { getLessonIndex } from "./schedule";
import type { PracticeLibraryData } from "./learning-types";

/** Keep other levels and daily variants out of the client module graph. */
export function getPracticePageData(level: PracticeLevel, date: string): PracticeLibraryData {
  const { levels, ...summary } = practiceLessons[getLessonIndex(date, practiceLessons.length)];
  return {
    grammar: grammarLessons[level], vocabulary: vocabularyLessons[level],
    writing: writingTasks[level], speaking: speakingTasks[level],
    reading: readingLessons[level], guides: practiceGuides[level],
    counts: learningContentCounts[level], dailyLesson: { ...summary, content: levels[level] },
    dailyStories: practiceLessons.map(({ id, title, topic, description }) => ({ id, title, topic, description })),
  };
}
