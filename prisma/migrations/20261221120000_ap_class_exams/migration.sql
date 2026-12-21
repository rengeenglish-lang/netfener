-- Class exams: a mock given to a class, live (in class) or self-paced with a deadline.
CREATE TYPE "ApAssignmentMode" AS ENUM ('LIVE', 'SELF_PACED');

CREATE TABLE "ap_assignments" (
    "id" TEXT NOT NULL,
    "courseId" TEXT NOT NULL,
    "mockId" TEXT NOT NULL,
    "mode" "ApAssignmentMode" NOT NULL,
    "opensAt" TIMESTAMP(3),
    "dueAt" TIMESTAMP(3),
    "meetingUrl" TEXT,
    "liveStartedAt" TIMESTAMP(3),
    "liveEndedAt" TIMESTAMP(3),
    "announcement" TEXT,
    "announcedAt" TIMESTAMP(3),
    "createdById" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ap_assignments_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "ap_assignments_courseId_idx" ON "ap_assignments"("courseId");
ALTER TABLE "ap_assignments" ADD CONSTRAINT "ap_assignments_courseId_fkey" FOREIGN KEY ("courseId") REFERENCES "ap_courses"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ap_assignments" ADD CONSTRAINT "ap_assignments_mockId_fkey" FOREIGN KEY ("mockId") REFERENCES "ap_mocks"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "ap_mocks" ADD COLUMN "classOnly" BOOLEAN NOT NULL DEFAULT false;

ALTER TABLE "ap_attempts" ADD COLUMN "assignmentId" TEXT,
ADD COLUMN "stopAt" TIMESTAMP(3),
ADD COLUMN "lastSeenAt" TIMESTAMP(3),
ADD COLUMN "currentQuestion" INTEGER,
ADD COLUMN "fullscreenExits" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN "blockedActions" INTEGER NOT NULL DEFAULT 0;
CREATE INDEX "ap_attempts_assignmentId_idx" ON "ap_attempts"("assignmentId");
ALTER TABLE "ap_attempts" ADD CONSTRAINT "ap_attempts_assignmentId_fkey" FOREIGN KEY ("assignmentId") REFERENCES "ap_assignments"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- The class's video call link (students only ever get a "Join exam room" button).
ALTER TABLE "ap_courses" ADD COLUMN "meetingUrl" TEXT;
