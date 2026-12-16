import type { PracticeLevel, PracticeQuestion, PracticeVocabulary, PracticeLevelContent } from "./content";
import type { GrammarLesson, VocabularyLesson } from "./curriculum";
import type { LevelGuides } from "./guide-types";

export type CommunicationMode = "reception" | "production" | "interaction" | "mediation";
export type LessonFocus = {
  module: string;
  canDo: string;
  task: string;
  mode: CommunicationMode;
};
/**
 * A reference chart in the classic grammar-chart layout: examples on the left, explanation on the right.
 * In examples, *word* marks the target form, and a line starting "INCORRECT:" shows a common error.
 */
export type GrammarChart = {
  rows: { examples: string[]; note: string }[];
  table?: { head: string[]; rows: string[][] };
};
/**
 * A step-by-step form guide: an optional "who uses what" table, then each form (positive, negative,
 * questions, short answers, or the topic's own cases) with its pattern and examples, then explicit rules.
 */
export type FormGuide = {
  table?: { head: string[]; rows: string[][] };
  steps: { label: string; pattern: string; examples: string[] }[];
  remember: string[];
};
export type ExtendedGrammarLesson = LessonFocus & {
  id: string; title: string; goal: string; rule: string;
  examples: string[]; mistake: string; questions: PracticeQuestion[];
  chart?: GrammarChart; directions?: string; guide?: FormGuide;
};
export type ExtendedVocabularyLesson = LessonFocus & {
  id: string; title: string; goal: string; words: PracticeVocabulary[];
};
export type WritingTask = LessonFocus & {
  id: string; title: string; prompt: string; minWords: number; maxWords: number;
  checklist: string[]; model: string;
};
export type SpeakingTask = LessonFocus & {
  id: string; title: string; scenario: string; prompt: string;
  preparation: string[]; models: string[]; checklist: string[];
  pronunciation: string; targetSeconds: number;
};
export type ReceptiveLesson = LessonFocus & {
  id: string; title: string; genre: string; context: string;
  paragraphs: string[]; vocabulary: PracticeVocabulary[];
  questions: PracticeQuestion[]; strategy: string; mediationTask: string;
};
export type LevelExpansion = {
  grammar: ExtendedGrammarLesson[];
  vocabulary: ExtendedVocabularyLesson[];
  writing: WritingTask[];
  speaking: SpeakingTask[];
  reading: ReceptiveLesson[];
  listening: ReceptiveLesson[];
};
export type ExpansionPair<Levels extends PracticeLevel> = Record<Levels, LevelExpansion>;
export type DailyStorySummary = { id: string; title: string; topic: string; description: string };
export type SelectedDailyLesson = DailyStorySummary & { content: PracticeLevelContent };
export type PracticeLibraryData = {
  grammar: GrammarLesson[]; vocabulary: VocabularyLesson[];
  writing: WritingTask[]; speaking: SpeakingTask[];
  reading: ReceptiveLesson[];
  guides: LevelGuides;
  counts: { grammar: number; vocabulary: number; words: number; writing: number; speaking: number; reading: number };
  dailyLesson: SelectedDailyLesson; dailyStories: DailyStorySummary[];
};
