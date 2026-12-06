-- CreateTable
CREATE TABLE "cambridge_results" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "testId" TEXT NOT NULL,
    "level" TEXT NOT NULL,
    "paperId" TEXT NOT NULL,
    "correct" INTEGER NOT NULL,
    "total" INTEGER NOT NULL,
    "shields" INTEGER,
    "scaleScore" INTEGER,
    "grade" TEXT,
    "parts" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "cambridge_results_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "cambridge_results_userId_createdAt_idx" ON "cambridge_results"("userId", "createdAt");

-- CreateIndex
CREATE INDEX "cambridge_results_userId_level_paperId_idx" ON "cambridge_results"("userId", "level", "paperId");

-- AddForeignKey
ALTER TABLE "cambridge_results" ADD CONSTRAINT "cambridge_results_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

