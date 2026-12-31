import { test, after } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { db } from "../server/db";
import {
  emailLevelResult,
  gradeExamLevelTest,
  gradeGeneralEnglish,
  hashIp,
  samplePublicExamQuestions,
} from "../server/services/public-level-test.service";
import { PLACEMENT_QUESTIONS } from "../content/english-placement";

const url = new URL(process.env.DATABASE_URL!);
if (!["127.0.0.1", "localhost"].includes(url.hostname) || !url.pathname.endsWith("_test")) throw new Error("Requires isolated local *_test database");
after(async () => db.$disconnect());

async function ielts() {
  return (
    (await db.examType.findUnique({ where: { code: "IELTS" } })) ??
    (await db.examType.create({ data: { code: "IELTS", slug: "ielts", name: "IELTS" } }))
  );
}

test("the General English test is graded on the server and saved without an account", async () => {
  // Every A1–B1 item right, nothing else answered: B1.
  const answers = Object.fromEntries(PLACEMENT_QUESTIONS.filter((q) => ["A1", "A2", "B1"].includes(q.band)).map((q) => [q.id, q.answer]));
  const result = await gradeGeneralEnglish({ answers: { ...answers, "not-a-question": 2 }, locale: "en", userId: null, ipHash: hashIp(`gen-${randomUUID()}`) });
  assert.equal(result.cefr, "B1");
  assert.equal(result.correct, 15);
  assert.equal(result.total, PLACEMENT_QUESTIONS.length);
  assert.deepEqual(result.breakdown.map((b) => b.correct), [5, 5, 5, 0, 0, 0]);
  const row = await db.publicLevelResult.findUniqueOrThrow({ where: { id: result.id } });
  assert.equal(row.email, null);
  assert.equal(row.testName, "General English Level Test");
});

test("an exam test only counts questions from its public pool, and the email is kept with the result", async () => {
  const stamp = randomUUID();
  const exam = await ielts();
  const topic = await db.diagnosticTopic.create({ data: { slug: `t-${stamp}`, name: `Matching ${stamp.slice(0, 6)}`, kind: "TOPIC", examFamilies: ["ACADEMIC_SKILLS"], examTypeId: exam.id } });
  const mk = (data: { questionType?: "MCQ" | "WRITING_TASK"; isActive?: boolean; mockSetNumber?: number | null; correctAnswer?: string | null }) =>
    db.diagnosticQuestion.create({
      data: { examFamily: "ACADEMIC_SKILLS", examTypeId: exam.id, topicId: topic.id, questionType: data.questionType ?? "MCQ", prompt: `Q ${randomUUID()}`, options: ["a", "b", "c", "d"], correctAnswer: data.correctAnswer === undefined ? "1" : data.correctAnswer, isActive: data.isActive ?? true, mockSetNumber: data.mockSetNumber ?? null },
    });
  const [q1, q2, q3] = await Promise.all([mk({}), mk({}), mk({})]);
  const [inactive, writing, mock] = await Promise.all([mk({ isActive: false }), mk({ questionType: "WRITING_TASK", correctAnswer: null }), mk({ mockSetNumber: 2 })]);

  const sample = await samplePublicExamQuestions(exam);
  const sampled = new Set(sample.map((q) => q.id));
  for (const q of [inactive, writing, mock]) assert.ok(!sampled.has(q.id), "inactive, writing and mock-paper questions never appear");
  const shown = sample.find((q) => q.id === q1.id);
  if (shown) {
    assert.equal(shown.options.length, 4);
    assert.ok(!("correctAnswer" in shown), "the answer never reaches the browser");
  }

  const ipHash = hashIp(`exam-${stamp}`);
  const result = await gradeExamLevelTest({
    slug: exam.slug,
    shownIds: [q1.id, q2.id, q3.id, inactive.id, writing.id, mock.id, "made-up"],
    answers: { [q1.id]: "1", [q2.id]: "1", [q3.id]: "0", [mock.id]: "1" },
    locale: "tr",
    userId: null,
    ipHash,
  });
  assert.equal(result.total, 3, "only the three eligible questions count");
  assert.equal(result.correct, 2);
  assert.equal(result.cefr, "B2"); // 67%
  assert.deepEqual(result.breakdown, [{ name: topic.name, correct: 2, total: 3 }]);

  // Email is not configured in tests: the address is saved, nothing is sent.
  const outcome = await emailLevelResult({ resultId: result.id, email: `  Visitor.${stamp}@Example.test `, marketingConsent: true, ipHash });
  assert.equal(outcome, "saved");
  const row = await db.publicLevelResult.findUniqueOrThrow({ where: { id: result.id } });
  assert.equal(row.email, `visitor.${stamp}@example.test`);
  assert.equal(row.marketingConsent, true);
  assert.equal(row.emailedAt, null);

  assert.equal(await emailLevelResult({ resultId: "missing", email: "a@example.test", marketingConsent: false, ipHash }), "missing");
  await db.publicLevelResult.update({ where: { id: result.id }, data: { createdAt: new Date(Date.now() - 2 * 86_400_000) } });
  assert.equal(await emailLevelResult({ resultId: result.id, email: "b@example.test", marketingConsent: false, ipHash }), "missing", "old results can't be mailed");
});

test("too many tests from one address in an hour are refused", async () => {
  const ipHash = hashIp(`flood-${randomUUID()}`);
  await db.publicLevelResult.createMany({ data: Array.from({ length: 30 }, () => ({ testKey: "genel-ingilizce", testName: "x", correct: 0, total: 30, breakdown: [], ipHash })) });
  await assert.rejects(gradeGeneralEnglish({ answers: {}, locale: "tr", userId: null, ipHash }), /rate/);
});
