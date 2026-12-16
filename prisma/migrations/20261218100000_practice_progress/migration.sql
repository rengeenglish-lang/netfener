-- İngilizce pratik progress saved to the account, and practice XP per day.
CREATE TABLE "practice_progress" (
    "userId" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "value" JSONB NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "practice_progress_pkey" PRIMARY KEY ("userId","key")
);

CREATE TABLE "practice_days" (
    "userId" TEXT NOT NULL,
    "day" TEXT NOT NULL,
    "xp" INTEGER NOT NULL DEFAULT 0,
    CONSTRAINT "practice_days_pkey" PRIMARY KEY ("userId","day")
);

ALTER TABLE "practice_progress" ADD CONSTRAINT "practice_progress_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "practice_days" ADD CONSTRAINT "practice_days_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "practice_days" ADD CONSTRAINT "practice_days_xp_range" CHECK ("xp" >= 0 AND "xp" <= 1000);
