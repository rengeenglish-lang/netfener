import type { PracticeLesson } from "../content";
import { storiesSet1 } from "./set1";
import { storiesSet2 } from "./set2";

/** Netfener's added daily stories, each written at all six levels. */
export const moreStories: PracticeLesson[] = [...storiesSet1, ...storiesSet2];
