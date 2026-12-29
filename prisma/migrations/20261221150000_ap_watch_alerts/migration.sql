-- Class exams: watching a student's pointer live, other-window detection and private warnings.
ALTER TABLE "ap_attempts" ADD COLUMN "focusLosses" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN "watchUntil" TIMESTAMP(3),
ADD COLUMN "pointer" JSONB,
ADD COLUMN "studentAlert" TEXT,
ADD COLUMN "studentAlertAt" TIMESTAMP(3);
