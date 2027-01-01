import { test, after } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { db } from "../server/db";
import { openTasksToday, railHomework, railNotes, railTasks, railWords } from "../server/services/tool-rail.service";
import { addDays, dayKey, dayKeyToDate, weekStartOf } from "../lib/coaching/time";

const url = new URL(process.env.DATABASE_URL!);
if (!["127.0.0.1", "localhost"].includes(url.hostname) || !url.pathname.endsWith("_test")) throw new Error("Requires isolated local *_test database");
after(async () => db.$disconnect());

test("the tool rail shows today's tasks, teacher homework, the word notebook and reading notes", async () => {
  const stamp = randomUUID();
  const user = await db.user.create({ data: { name: "Rail Student", email: `rail${stamp}@example.test` } });
  const teacher = await db.user.create({ data: { name: "Rail Teacher", email: `t${stamp}@example.test`, role: "TEACHER" } });
  const today = dayKey(new Date());
  const week = await db.studyPlanWeek.create({ data: { userId: user.id, weekStart: dayKeyToDate(weekStartOf(today)) } });
  const prescription = await db.teacherPrescription.create({ data: { studentId: user.id, teacherId: teacher.id, items: [] } });
  await db.studyTask.createMany({ data: [
    { weekId: week.id, userId: user.id, date: dayKeyToDate(today), position: 0, kind: "LESSON", title: "Lesson", minutes: 20, status: "DONE" },
    { weekId: week.id, userId: user.id, date: dayKeyToDate(today), position: 1, kind: "PRACTICE", title: "Practice", minutes: 15 },
    { weekId: week.id, userId: user.id, date: dayKeyToDate(addDays(today, 30)), position: 0, kind: "MOCK", title: "Far away", minutes: 60 },
  ] });

  assert.equal(await openTasksToday(user.id), 1);
  const tasks = await railTasks(user.id);
  assert.equal(tasks.hasPlan, true);
  assert.deepEqual(tasks.tasks.map((t) => [t.title, t.status]), [["Lesson", "DONE"], ["Practice", "PLANNED"]]);
  assert.equal(tasks.todayDone, 1);

  {
    await db.studyTask.create({ data: { weekId: week.id, userId: user.id, date: dayKeyToDate(addDays(today, -1)), kind: "READING", title: "Homework", minutes: 30, prescriptionId: prescription.id } });
    const homework = await railHomework(user.id);
    assert.equal(homework.open[0]?.title, "Homework");
    assert.equal(homework.open[0]?.overdue, true);
  }

  await db.vocabCard.createMany({ data: [
    { userId: user.id, term: "albeit", meaning: "-e rağmen", source: "STUDENT", dueAt: new Date(Date.now() - 1000), lapses: 1 },
    { userId: user.id, term: "prevalence", meaning: "yaygınlık", source: "STUDENT", dueAt: new Date(Date.now() + 86_400_000), masteredAt: new Date() },
  ] });
  const words = await railWords(user.id);
  assert.deepEqual([words.cards, words.due, words.hard, words.mastered], [2, 1, 1, 1]);

  await db.practiceProgress.createMany({ data: [
    { userId: user.id, key: "notes:reading:B1:x", value: { "0.1": { w: "habitat", c: "yellow" }, "0.4": { w: "decline", n: "azalma" } } },
    { userId: user.id, key: "notes:story:A2:y", value: { "2.0": { w: "brave", c: "pink" }, broken: 3 } },
    { userId: user.id, key: "reading:B1:x", value: { done: true } },
  ] });
  const notes = await railNotes(user.id);
  assert.equal(notes.total, 3, "only annotation entries count; malformed ones are skipped");
  assert.equal(notes.notes[0].word, "decline", "written notes come first");
  assert.equal(notes.notes.find((n) => n.word === "brave")?.place, "story");
});
