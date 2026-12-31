-- Free level tests on the public /seviye-testi pages, and the emails visitors leave for their results.
CREATE TABLE "public_level_results" (
    "id" TEXT NOT NULL,
    "testKey" TEXT NOT NULL,
    "testName" TEXT NOT NULL,
    "correct" INTEGER NOT NULL,
    "total" INTEGER NOT NULL,
    "cefr" TEXT,
    "breakdown" JSONB NOT NULL,
    "locale" TEXT NOT NULL DEFAULT 'tr',
    "userId" TEXT,
    "ipHash" TEXT,
    "email" TEXT,
    "marketingConsent" BOOLEAN NOT NULL DEFAULT false,
    "emailedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "public_level_results_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "public_level_results_createdAt_idx" ON "public_level_results"("createdAt");
CREATE INDEX "public_level_results_email_idx" ON "public_level_results"("email");
CREATE INDEX "public_level_results_ipHash_createdAt_idx" ON "public_level_results"("ipHash", "createdAt");
