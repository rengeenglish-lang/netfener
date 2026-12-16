import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { grammarLessons, vocabularyLessons, readingLessons, writingTasks, speakingTasks } from "../lib/daily-practice/curriculum";
import { practiceLessons } from "../lib/daily-practice/content";

const LEVELS = ["A1", "A2", "B1", "B2", "C1", "C2"] as const;

test("every CEFR level has lessons in each English practice section", () => {
  for (const level of LEVELS) {
    for (const [name, bank] of Object.entries({ grammarLessons, vocabularyLessons, readingLessons, writingTasks, speakingTasks })) {
      assert.ok((bank as Record<string, unknown[]>)[level]?.length > 0, `${name} ${level}`);
    }
  }
  assert.ok(practiceLessons.length > 0);
});

test("the practice studio links stay inside Netfener and carry Netfener branding", () => {
  for (const file of readdirSync("components/daily-practice")) {
    const text = readFileSync(`components/daily-practice/${file}`, "utf8");
    assert.doesNotMatch(text, /\$\{locale\}\//, `${file} still builds /{locale}/ links`);
    assert.doesNotMatch(text, /novatalky/i, `${file} still mentions the old brand`);
    assert.doesNotMatch(text, /\b(?:bg|text|border)-(?:indigo|violet|purple|nova)\b|-(?:indigo|violet|purple)-\d/, `${file} still uses the old purple palette`);
  }
});
