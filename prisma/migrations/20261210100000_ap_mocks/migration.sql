-- CreateEnum
CREATE TYPE "ApMockStatus" AS ENUM ('DRAFT', 'REVIEW', 'PUBLISHED', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "ApQuestionType" AS ENUM ('MCQ', 'FRQ');

-- CreateEnum
CREATE TYPE "ApAttemptStatus" AS ENUM ('IN_PROGRESS', 'SUBMITTED', 'MARKED');

-- CreateTable
CREATE TABLE "ap_subjects" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "isMath" BOOLEAN NOT NULL DEFAULT false,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ap_subjects_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "user_ap_exams" (
    "userId" TEXT NOT NULL,
    "subjectId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "user_ap_exams_pkey" PRIMARY KEY ("userId","subjectId")
);

-- CreateTable
CREATE TABLE "ap_materials" (
    "id" TEXT NOT NULL,
    "subjectId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "url" TEXT NOT NULL,
    "isFree" BOOLEAN NOT NULL DEFAULT false,
    "ownerTeacherId" TEXT,
    "isPublished" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ap_materials_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ap_mocks" (
    "id" TEXT NOT NULL,
    "subjectId" TEXT NOT NULL,
    "ownerTeacherId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "status" "ApMockStatus" NOT NULL DEFAULT 'DRAFT',
    "sections" JSONB NOT NULL,
    "timeLimitMinutes" INTEGER NOT NULL DEFAULT 0,
    "calculator" BOOLEAN NOT NULL DEFAULT false,
    "scratchNotes" BOOLEAN NOT NULL DEFAULT false,
    "approvedById" TEXT,
    "publishedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ap_mocks_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ap_mock_questions" (
    "id" TEXT NOT NULL,
    "mockId" TEXT NOT NULL,
    "section" INTEGER NOT NULL DEFAULT 0,
    "type" "ApQuestionType" NOT NULL,
    "prompt" TEXT NOT NULL,
    "choices" JSONB,
    "answerKey" TEXT,
    "rubric" TEXT,
    "marks" INTEGER NOT NULL DEFAULT 1,
    "wordLimit" INTEGER,
    "order" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "ap_mock_questions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ap_attempts" (
    "id" TEXT NOT NULL,
    "mockId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "status" "ApAttemptStatus" NOT NULL DEFAULT 'IN_PROGRESS',
    "startedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "sectionIndex" INTEGER NOT NULL DEFAULT 0,
    "sectionEndsAt" TIMESTAMP(3),
    "deadlineAt" TIMESTAMP(3) NOT NULL,
    "submittedAt" TIMESTAMP(3),
    "markedAt" TIMESTAMP(3),
    "score" DOUBLE PRECISION,
    "maxScore" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "autosavedAt" TIMESTAMP(3),
    "tabSwitches" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "ap_attempts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ap_attempt_answers" (
    "attemptId" TEXT NOT NULL,
    "questionId" TEXT NOT NULL,
    "response" TEXT,
    "flagged" BOOLEAN NOT NULL DEFAULT false,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ap_attempt_answers_pkey" PRIMARY KEY ("attemptId","questionId")
);

-- CreateTable
CREATE TABLE "ap_marks" (
    "attemptId" TEXT NOT NULL,
    "questionId" TEXT NOT NULL,
    "markerTeacherId" TEXT NOT NULL,
    "score" DOUBLE PRECISION NOT NULL,
    "comment" TEXT,
    "markedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ap_marks_pkey" PRIMARY KEY ("attemptId","questionId")
);

-- CreateTable
CREATE TABLE "ap_attempt_events" (
    "id" TEXT NOT NULL,
    "attemptId" TEXT NOT NULL,
    "kind" TEXT NOT NULL,
    "detail" JSONB,
    "at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ap_attempt_events_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "ap_subjects_slug_key" ON "ap_subjects"("slug");

-- CreateIndex
CREATE INDEX "ap_materials_subjectId_idx" ON "ap_materials"("subjectId");

-- CreateIndex
CREATE INDEX "ap_mocks_subjectId_status_idx" ON "ap_mocks"("subjectId", "status");

-- CreateIndex
CREATE INDEX "ap_mocks_ownerTeacherId_idx" ON "ap_mocks"("ownerTeacherId");

-- CreateIndex
CREATE INDEX "ap_mock_questions_mockId_section_order_idx" ON "ap_mock_questions"("mockId", "section", "order");

-- CreateIndex
CREATE INDEX "ap_attempts_userId_status_idx" ON "ap_attempts"("userId", "status");

-- CreateIndex
CREATE INDEX "ap_attempts_mockId_status_submittedAt_idx" ON "ap_attempts"("mockId", "status", "submittedAt");

-- CreateIndex
CREATE INDEX "ap_attempt_events_attemptId_at_idx" ON "ap_attempt_events"("attemptId", "at");

-- AddForeignKey
ALTER TABLE "user_ap_exams" ADD CONSTRAINT "user_ap_exams_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_ap_exams" ADD CONSTRAINT "user_ap_exams_subjectId_fkey" FOREIGN KEY ("subjectId") REFERENCES "ap_subjects"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ap_materials" ADD CONSTRAINT "ap_materials_subjectId_fkey" FOREIGN KEY ("subjectId") REFERENCES "ap_subjects"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ap_materials" ADD CONSTRAINT "ap_materials_ownerTeacherId_fkey" FOREIGN KEY ("ownerTeacherId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ap_mocks" ADD CONSTRAINT "ap_mocks_subjectId_fkey" FOREIGN KEY ("subjectId") REFERENCES "ap_subjects"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ap_mocks" ADD CONSTRAINT "ap_mocks_ownerTeacherId_fkey" FOREIGN KEY ("ownerTeacherId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ap_mock_questions" ADD CONSTRAINT "ap_mock_questions_mockId_fkey" FOREIGN KEY ("mockId") REFERENCES "ap_mocks"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ap_attempts" ADD CONSTRAINT "ap_attempts_mockId_fkey" FOREIGN KEY ("mockId") REFERENCES "ap_mocks"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ap_attempts" ADD CONSTRAINT "ap_attempts_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ap_attempt_answers" ADD CONSTRAINT "ap_attempt_answers_attemptId_fkey" FOREIGN KEY ("attemptId") REFERENCES "ap_attempts"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ap_attempt_answers" ADD CONSTRAINT "ap_attempt_answers_questionId_fkey" FOREIGN KEY ("questionId") REFERENCES "ap_mock_questions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ap_marks" ADD CONSTRAINT "ap_marks_attemptId_fkey" FOREIGN KEY ("attemptId") REFERENCES "ap_attempts"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ap_marks" ADD CONSTRAINT "ap_marks_questionId_fkey" FOREIGN KEY ("questionId") REFERENCES "ap_mock_questions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ap_marks" ADD CONSTRAINT "ap_marks_markerTeacherId_fkey" FOREIGN KEY ("markerTeacherId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ap_attempt_events" ADD CONSTRAINT "ap_attempt_events_attemptId_fkey" FOREIGN KEY ("attemptId") REFERENCES "ap_attempts"("id") ON DELETE CASCADE ON UPDATE CASCADE;


-- The AP subjects students can add. Admins can switch any of them off.
INSERT INTO "ap_subjects" ("id", "slug", "name", "isMath", "sortOrder") VALUES
  ('ap-calculus-ab', 'calculus-ab', 'AP Calculus AB', true, 10),
  ('ap-calculus-bc', 'calculus-bc', 'AP Calculus BC', true, 20),
  ('ap-statistics', 'statistics', 'AP Statistics', true, 30),
  ('ap-physics-1', 'physics-1', 'AP Physics 1', true, 40),
  ('ap-chemistry', 'chemistry', 'AP Chemistry', true, 50),
  ('ap-biology', 'biology', 'AP Biology', false, 60),
  ('ap-english-language', 'english-language', 'AP English Language', false, 70),
  ('ap-english-literature', 'english-literature', 'AP English Literature', false, 80),
  ('ap-macroeconomics', 'macroeconomics', 'AP Macroeconomics', true, 90),
  ('ap-microeconomics', 'microeconomics', 'AP Microeconomics', true, 100),
  ('ap-psychology', 'psychology', 'AP Psychology', false, 110),
  ('ap-computer-science-a', 'computer-science-a', 'AP Computer Science A', false, 120),
  ('ap-world-history', 'world-history', 'AP World History', false, 130)
ON CONFLICT ("slug") DO NOTHING;
