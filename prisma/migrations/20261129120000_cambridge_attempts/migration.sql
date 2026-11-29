CREATE TABLE "cambridge_attempts" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "userId" TEXT NOT NULL,
  "attemptKey" TEXT NOT NULL,
  "testId" TEXT NOT NULL,
  "paperId" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "paperName" TEXT NOT NULL,
  "level" TEXT NOT NULL,
  "correct" INTEGER NOT NULL,
  "total" INTEGER NOT NULL,
  "answers" JSONB NOT NULL,
  "result" JSONB NOT NULL,
  "completedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "cambridge_attempts_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "cambridge_attempts_score_check" CHECK ("correct" >= 0 AND "total" >= "correct")
);
CREATE UNIQUE INDEX "cambridge_attempts_userId_attemptKey_key" ON "cambridge_attempts"("userId", "attemptKey");
CREATE INDEX "cambridge_attempts_userId_completedAt_idx" ON "cambridge_attempts"("userId", "completedAt");
