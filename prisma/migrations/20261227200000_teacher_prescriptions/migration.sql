-- CreateEnum
CREATE TYPE "PrescriptionStatus" AS ENUM ('QUEUED', 'ACTIVE', 'COMPLETED', 'CANCELLED');

-- AlterTable
ALTER TABLE "study_tasks" ADD COLUMN "prescriptionId" TEXT;

-- CreateTable
CREATE TABLE "teacher_prescriptions" (
    "id" TEXT NOT NULL,
    "studentId" TEXT NOT NULL,
    "teacherId" TEXT NOT NULL,
    "liveSessionId" TEXT,
    "note" TEXT,
    "items" JSONB NOT NULL,
    "status" "PrescriptionStatus" NOT NULL DEFAULT 'QUEUED',
    "activatedAt" TIMESTAMP(3),
    "completedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "teacher_prescriptions_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "study_tasks_prescriptionId_idx" ON "study_tasks"("prescriptionId");
CREATE INDEX "teacher_prescriptions_studentId_status_idx" ON "teacher_prescriptions"("studentId", "status");
CREATE INDEX "teacher_prescriptions_teacherId_createdAt_idx" ON "teacher_prescriptions"("teacherId", "createdAt");
CREATE INDEX "teacher_prescriptions_liveSessionId_idx" ON "teacher_prescriptions"("liveSessionId");

-- AddForeignKey
ALTER TABLE "study_tasks" ADD CONSTRAINT "study_tasks_prescriptionId_fkey" FOREIGN KEY ("prescriptionId") REFERENCES "teacher_prescriptions"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "teacher_prescriptions" ADD CONSTRAINT "teacher_prescriptions_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "teacher_prescriptions" ADD CONSTRAINT "teacher_prescriptions_teacherId_fkey" FOREIGN KEY ("teacherId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "teacher_prescriptions" ADD CONSTRAINT "teacher_prescriptions_liveSessionId_fkey" FOREIGN KEY ("liveSessionId") REFERENCES "live_sessions"("id") ON DELETE SET NULL ON UPDATE CASCADE;
