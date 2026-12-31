import "server-only";
import { createHash } from "node:crypto";
import { db } from "@/server/db";
import { getSiteUrl } from "@/server/env";
import { emailConfigured } from "@/server/email/send";
import { sendOnce } from "@/server/email/transactional";
import { renderLevelResultEmail } from "@/lib/email/templates";
import { examFamilyForCode, hasLiveDiagnostic } from "@/lib/diagnostics/exam-family";
import { MANUAL_GRADING_TYPES, gradeAutoAnswer } from "@/lib/diagnostics/grading";
import { displayOptions } from "@/lib/diagnostics/option-order";
import { cefrFromPercentage } from "@/lib/diagnostics/cefr";
import { PLACEMENT_BANDS, PLACEMENT_QUESTIONS } from "@/content/english-placement";
import { gradePlacement } from "@/lib/speaking-club";
import { submitPlacement } from "@/server/services/speaking-club.service";
import type { Prisma } from "@/lib/generated/prisma/client";

/**
 * Free level tests anyone can take without an account (/seviye-testi). Only prompts and options
 * reach the browser; grading happens here. Every graded test is saved, and the visitor may then
 * ask for the result by email: the address is kept with the result for the admin's list.
 */

export const GENERAL_KEY = "genel-ingilizce";
const QUESTIONS_PER_TOPIC = 3;
const MAX_QUESTIONS = 40;
const GRADES_PER_IP_HOUR = 30;
const EMAILS_PER_IP_HOUR = 10;
const EMAILS_PER_ADDRESS_DAY = 5;
const EMAILS_PER_RESULT = 3;

export type PublicQuestion = {
  id: string;
  prompt: string;
  passageText: string | null;
  audioUrl: string | null;
  options: { option: string; index: number; letter: string }[];
};
export type TopicScore = { name: string; correct: number; total: number };
export type PublicResult = { id: string; testKey: string; testName: string; correct: number; total: number; cefr: string | null; breakdown: TopicScore[] };

export function hashIp(ip: string | null) {
  if (!ip) return null;
  return createHash("sha256").update(`${ip}:${process.env.AUTH_SECRET ?? "netfener"}`).digest("hex").slice(0, 32);
}

/** The exams with a public level test, in the site's order. */
export async function listPublicLevelExams() {
  const exams = await db.examType.findMany({ where: { active: true }, orderBy: { displayOrder: "asc" }, select: { slug: true, name: true, code: true } });
  return exams.filter((e) => hasLiveDiagnostic(e.code));
}

export async function getPublicLevelExam(slug: string) {
  const exam = await db.examType.findUnique({ where: { slug }, select: { id: true, slug: true, name: true, code: true, active: true } });
  return exam && exam.active && hasLiveDiagnostic(exam.code) ? exam : null;
}

/** The questions any visitor may be graded on for this exam: active, auto-graded, outside the mock papers. */
function eligibleWhere(exam: { id: string; code: Parameters<typeof examFamilyForCode>[0] }): Prisma.DiagnosticQuestionWhereInput {
  return {
    isActive: true,
    examFamily: examFamilyForCode(exam.code),
    mockSetNumber: null,
    questionType: { notIn: MANUAL_GRADING_TYPES },
    correctAnswer: { not: null },
    OR: [{ examTypeId: null }, { examTypeId: exam.id }],
    topic: { isActive: true },
  };
}

function shuffle<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/** A few questions from every topic, with a reading passage's questions kept together. */
export async function samplePublicExamQuestions(exam: { id: string; code: Parameters<typeof examFamilyForCode>[0] }): Promise<PublicQuestion[]> {
  const pool = await db.diagnosticQuestion.findMany({
    where: eligibleWhere(exam),
    select: { id: true, topicId: true, prompt: true, passageText: true, audioUrl: true, options: true },
    orderBy: { createdAt: "asc" },
  });
  const byTopic = new Map<string, typeof pool>();
  for (const q of pool) {
    if (!Array.isArray(q.options) || q.options.length < 2) continue;
    byTopic.set(q.topicId, [...(byTopic.get(q.topicId) ?? []), q]);
  }
  const picked = [...byTopic.values()].flatMap((qs) => shuffle(qs).slice(0, QUESTIONS_PER_TOPIC));
  // Group by passage, shuffle the groups, then cap the length without splitting a passage.
  const groups = new Map<string, typeof pool>();
  for (const q of picked) {
    const key = q.passageText ?? `single:${q.id}`;
    groups.set(key, [...(groups.get(key) ?? []), q]);
  }
  const out: typeof pool = [];
  for (const group of shuffle([...groups.values()])) {
    if (out.length && out.length + group.length > MAX_QUESTIONS) continue;
    out.push(...group);
  }
  return out.map((q) => ({ id: q.id, prompt: q.prompt, passageText: q.passageText, audioUrl: q.audioUrl, options: displayOptions(q.id, q.options as string[]) }));
}

export function generalEnglishQuestions(): PublicQuestion[] {
  return PLACEMENT_QUESTIONS.map((q) => ({ id: q.id, prompt: q.prompt, passageText: null, audioUrl: null, options: q.options.map((option, index) => ({ option, index, letter: "ABCD"[index] })) }));
}

export class LevelTestError extends Error {}

async function checkGradeLimit(ipHash: string | null) {
  if (!ipHash) return;
  const recent = await db.publicLevelResult.count({ where: { ipHash, createdAt: { gte: new Date(Date.now() - 3_600_000) } } });
  if (recent >= GRADES_PER_IP_HOUR) throw new LevelTestError("rate");
}

function toResult(row: { id: string; testKey: string; testName: string; correct: number; total: number; cefr: string | null; breakdown: unknown }): PublicResult {
  return { id: row.id, testKey: row.testKey, testName: row.testName, correct: row.correct, total: row.total, cefr: row.cefr, breakdown: (row.breakdown as TopicScore[]) ?? [] };
}

/** Grades the General English test (the same 30 items as the members' test). */
export async function gradeGeneralEnglish(input: { answers: Record<string, number>; locale: string; userId: string | null; ipHash: string | null }) {
  await checkGradeLimit(input.ipHash);
  const known = new Map(PLACEMENT_QUESTIONS.map((q) => [q.id, q]));
  const clean = Object.fromEntries(Object.entries(input.answers).filter(([id, v]) => known.has(id) && Number.isInteger(v) && v >= 0 && v <= 3));
  const graded = gradePlacement(clean);
  const breakdown = PLACEMENT_BANDS.map((band) => {
    const qs = PLACEMENT_QUESTIONS.filter((q) => q.band === band);
    return { name: band, correct: qs.filter((q) => clean[q.id] === q.answer).length, total: qs.length };
  });
  const testName = input.locale === "en" ? "General English Level Test" : "Genel İngilizce Seviye Testi";
  const row = await db.publicLevelResult.create({
    data: { testKey: GENERAL_KEY, testName, correct: graded.correct, total: graded.total, cefr: graded.cefr, breakdown, locale: input.locale, userId: input.userId, ipHash: input.ipHash },
  });
  // Members keep their level for Speaking Club groups, as with the test in their panel.
  if (input.userId) await submitPlacement(input.userId, clean).catch(() => undefined);
  return toResult(row);
}

/** Grades an exam level test. Only ids from this exam's public pool count; anything else is ignored. */
export async function gradeExamLevelTest(input: { slug: string; shownIds: string[]; answers: Record<string, string>; locale: string; userId: string | null; ipHash: string | null }) {
  const exam = await getPublicLevelExam(input.slug);
  if (!exam) throw new LevelTestError("exam");
  await checkGradeLimit(input.ipHash);
  const ids = [...new Set(input.shownIds)].slice(0, MAX_QUESTIONS * 2);
  const questions = await db.diagnosticQuestion.findMany({
    where: { ...eligibleWhere(exam), id: { in: ids } },
    select: { id: true, correctAnswer: true, topic: { select: { name: true } } },
  });
  if (questions.length === 0) throw new LevelTestError("empty");
  const topics = new Map<string, TopicScore>();
  let correct = 0;
  for (const q of questions) {
    const ok = gradeAutoAnswer(q.correctAnswer, input.answers[q.id] ?? null) === true;
    if (ok) correct += 1;
    const t = topics.get(q.topic.name) ?? { name: q.topic.name, correct: 0, total: 0 };
    t.total += 1;
    if (ok) t.correct += 1;
    topics.set(q.topic.name, t);
  }
  const total = questions.length;
  const academic = examFamilyForCode(exam.code) === "ACADEMIC_SKILLS";
  const cefr = academic ? cefrFromPercentage((correct / total) * 100) : null;
  const breakdown = [...topics.values()].sort((a, b) => a.correct / a.total - b.correct / b.total);
  const testName = input.locale === "en" ? `${exam.name} Level Test` : `${exam.name} Seviye Testi`;
  const row = await db.publicLevelResult.create({
    data: { testKey: exam.slug, testName, correct, total, cefr, breakdown, locale: input.locale, userId: input.userId, ipHash: input.ipHash },
  });
  return toResult(row);
}

export type EmailOutcome = "sent" | "saved" | "rate" | "missing";

/** Saves the address on the result and mails the result to it. */
export async function emailLevelResult(input: { resultId: string; email: string; marketingConsent: boolean; ipHash: string | null }): Promise<EmailOutcome> {
  const row = await db.publicLevelResult.findUnique({ where: { id: input.resultId } });
  // Results are only mailed within a day of the test, so an old result id can't be reused.
  if (!row || Date.now() - row.createdAt.getTime() > 86_400_000) return "missing";
  const email = input.email.trim().toLowerCase();
  const since = (ms: number) => new Date(Date.now() - ms);
  const [byIp, byAddress, byResult] = await Promise.all([
    input.ipHash ? db.emailLog.count({ where: { kind: "level-result", createdAt: { gte: since(3_600_000) }, key: { endsWith: `:${input.ipHash}` } } }) : 0,
    db.emailLog.count({ where: { kind: "level-result", to: email, createdAt: { gte: since(86_400_000) } } }),
    db.emailLog.count({ where: { kind: "level-result", key: { startsWith: `level-result:${row.id}:` } } }),
  ]);
  if (byIp >= EMAILS_PER_IP_HOUR || byAddress >= EMAILS_PER_ADDRESS_DAY || byResult >= EMAILS_PER_RESULT) return "rate";

  await db.publicLevelResult.update({ where: { id: row.id }, data: { email, marketingConsent: input.marketingConsent || row.marketingConsent } });
  if (!emailConfigured()) return "saved";

  const site = getSiteUrl().replace(/\/$/, "");
  const path = row.testKey === GENERAL_KEY ? `/seviye-testi/${GENERAL_KEY}` : `/seviye-testi/${row.testKey}`;
  const content = renderLevelResultEmail(
    { testName: row.testName, correct: row.correct, total: row.total, cefr: row.cefr, topics: (row.breakdown as TopicScore[]) ?? [], retakeUrl: `${site}${path}`, registerUrl: `${site}/register`, siteUrl: site },
    row.locale === "en" ? "en" : "tr",
  );
  // The key ends with the visitor's IP hash so the hourly limit above can count by it.
  const sent = await sendOnce(`level-result:${row.id}:${email}:${input.ipHash ?? "-"}`, "level-result", email, content);
  if (!sent) return "saved";
  await db.publicLevelResult.update({ where: { id: row.id }, data: { emailedAt: new Date() } });
  return "sent";
}

/** The admin list: results with an address first (newest), then everything else if asked. */
export async function listPublicLevelResults(opts: { withEmailOnly: boolean; take?: number }) {
  return db.publicLevelResult.findMany({
    where: opts.withEmailOnly ? { email: { not: null } } : {},
    orderBy: { createdAt: "desc" },
    take: opts.take ?? 500,
  });
}

export function countPublicLevelResultsSince(days: number) {
  return db.publicLevelResult.count({ where: { createdAt: { gte: new Date(Date.now() - days * 86_400_000) } } });
}
