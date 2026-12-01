CREATE TABLE "daily_study_times" (
 "userId" TEXT NOT NULL REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE,
 "day" DATE NOT NULL, "category" TEXT NOT NULL, "seconds" INTEGER NOT NULL DEFAULT 0 CHECK ("seconds" BETWEEN 0 AND 86400),
 PRIMARY KEY ("userId", "day", "category")
);
CREATE INDEX "daily_study_times_day_idx" ON "daily_study_times"("day");
CREATE TABLE "study_sessions" (
 "id" TEXT NOT NULL, "userId" TEXT NOT NULL REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE,
 "category" TEXT NOT NULL, "path" TEXT NOT NULL, "startedAt" TIMESTAMP(3) NOT NULL,
 "lastActiveAt" TIMESTAMP(3) NOT NULL, "seconds" INTEGER NOT NULL DEFAULT 0 CHECK ("seconds" >= 0),
 PRIMARY KEY ("userId", "id")
);
CREATE INDEX "study_sessions_userId_startedAt_idx" ON "study_sessions"("userId", "startedAt");
CREATE INDEX "study_sessions_startedAt_idx" ON "study_sessions"("startedAt");
CREATE TABLE "study_clocks" (
 "userId" TEXT PRIMARY KEY REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE,
 "lastEnd" TIMESTAMP(3) NOT NULL
);
