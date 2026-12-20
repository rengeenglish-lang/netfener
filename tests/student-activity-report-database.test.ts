import { test, after } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { db } from "../server/db";
import { getStudentActivityReport } from "../server/services/student-activity-report.service";

const url = new URL(process.env.DATABASE_URL!);
if (!["127.0.0.1", "localhost"].includes(url.hostname) || !url.pathname.endsWith("_test")) throw new Error("Requires isolated local *_test database");
after(async () => db.$disconnect());

const DAY = 86_400_000;

test("the activity report gathers one student's activity from across the site, within the chosen period", async () => {
  const stamp = randomUUID();
  const now = new Date();
  const daysAgo = (days: number) => new Date(now.getTime() - days * DAY);
  const student = await db.user.create({ data: { name: "Report Student", email: `r${stamp}@example.test`, createdAt: daysAgo(200) } });
  const other = await db.user.create({ data: { name: "Other", email: `o${stamp}@example.test` } });

  await db.authSession.create({ data: { userId: student.id, deviceName: "Chrome · Windows", createdAt: daysAgo(2) } });
  await db.userVisit.create({ data: { userId: student.id, day: daysAgo(2), pageViews: 14, lastSeen: daysAgo(2) } });
  await db.englishPlacement.create({ data: { userId: student.id, cefr: "B1", correct: 30, total: 40, answers: {}, createdAt: daysAgo(3) } });
  await db.lexiconSetTest.create({ data: { userId: student.id, level: "B2", setNumber: 4, score: 18, total: 20, createdAt: daysAgo(5) } });
  await db.cambridgeResult.create({ data: { userId: student.id, testId: "ket-1", level: "A2", paperId: "rw", correct: 25, total: 32, parts: [], createdAt: daysAgo(4) } });
  await db.practiceDay.create({ data: { userId: student.id, day: daysAgo(1).toISOString().slice(0, 10), xp: 45 } });
  await db.userBadge.create({ data: { userId: student.id, badgeKey: `streak-${stamp}`, earnedAt: daysAgo(1) } });
  // Outside a 30-day window, and someone else's activity: neither may appear.
  await db.englishPlacement.create({ data: { userId: student.id, cefr: "A2", correct: 20, total: 40, answers: {}, createdAt: daysAgo(60) } });
  await db.englishPlacement.create({ data: { userId: other.id, cefr: "C1", correct: 39, total: 40, answers: {}, createdAt: daysAgo(1) } });

  const month = await getStudentActivityReport(student.id, "30", "en", now);
  assert.ok(month);
  const titles = month.events.map((event) => `${event.title} | ${event.detail ?? ""}`);
  assert.ok(titles.some((line) => line.startsWith("Signed in | Chrome")), titles.join("\n"));
  assert.ok(titles.some((line) => line.includes("English placement test | B1 · 30/40")));
  assert.ok(titles.some((line) => line.includes("Cambridge A2 test") && line.includes("25/32")));
  assert.ok(titles.some((line) => line.includes("Did English practice | 45 XP")));
  assert.ok(!titles.some((line) => line.includes("A2 · 20/40")), "older than the period");
  assert.ok(!titles.some((line) => line.includes("C1")), "another student's result");
  assert.ok(!titles.some((line) => line.startsWith("Created an account")), "joined before the period");

  // Newest first, page views counted, summary figures worded.
  const times = month.events.map((event) => event.at.getTime());
  assert.deepEqual(times, [...times].sort((a, b) => b - a));
  assert.equal(month.pageViews, 14);
  assert.ok(month.activeDays >= 4);
  assert.ok(month.summary.find((row) => row.area === "practice")?.facts.some((fact) => fact.includes("45 XP")));
  assert.equal(month.summary.find((row) => row.area === "achievements")?.count, 1);

  const all = await getStudentActivityReport(student.id, "all", "tr", now);
  assert.ok(all?.events.some((event) => event.title === "Hesap açtı"));
  assert.ok(all?.events.some((event) => event.detail === "A2 · 20/40"));
  assert.equal(await getStudentActivityReport(`missing-${stamp}`, "30", "en", now), null);
});

test("the report includes Kelime Motoru words and practice-studio work", async () => {
  const stamp = randomUUID();
  const now = new Date();
  const daysAgo = (days: number) => new Date(now.getTime() - days * DAY);
  const student = await db.user.create({ data: { name: "Practice Student", email: `p${stamp}@example.test` } });
  await db.lexiconWordState.createMany({ data: [
    { userId: student.id, wordId: `w1-${stamp}`, level: "B1", status: "KNOWN", updatedAt: daysAgo(2) },
    { userId: student.id, wordId: `w2-${stamp}`, level: "B1", status: "LEARNING", note: "tricky", updatedAt: daysAgo(2) },
    { userId: student.id, wordId: `w3-${stamp}`, level: "B1", status: "KNOWN", updatedAt: daysAgo(40) },
  ] });
  await db.practiceProgress.create({ data: { userId: student.id, key: "grammar:B1:present-perfect", value: { read: true }, updatedAt: daysAgo(1) } });

  const month = await getStudentActivityReport(student.id, "30", "en", now);
  assert.ok(month);
  const lines = month.events.map((event) => `${event.title} | ${event.detail ?? ""}`);
  assert.ok(lines.includes("Kelime Motoru: studied 2 words (B1) | 1 known, 1 learning, 1 notes"), lines.join("\n"));
  assert.ok(lines.includes("Worked in the practice studio | Grammar · B1 · present perfect"), lines.join("\n"));
  const practice = month.summary.find((row) => row.area === "practice");
  assert.ok(practice?.facts.some((fact) => fact.startsWith("Kelime Motoru: 2 words studied (1 known, 1 learning)")), practice?.facts.join("\n"));
  assert.ok(practice?.facts.some((fact) => fact.startsWith("Practice studio: 1 items")));
});
