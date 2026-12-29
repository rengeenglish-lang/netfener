-- Messenger-style chat: one conversation per student, one row per message.
CREATE TABLE "chat_messages" (
    "id" TEXT NOT NULL,
    "studentId" TEXT NOT NULL,
    "senderId" TEXT,
    "fromStaff" BOOLEAN NOT NULL,
    "body" TEXT NOT NULL,
    "readAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "chat_messages_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "chat_messages_studentId_createdAt_idx" ON "chat_messages"("studentId", "createdAt");
CREATE INDEX "chat_messages_fromStaff_readAt_idx" ON "chat_messages"("fromStaff", "readAt");
ALTER TABLE "chat_messages" ADD CONSTRAINT "chat_messages_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "chat_messages" ADD CONSTRAINT "chat_messages_senderId_fkey" FOREIGN KEY ("senderId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- Copy every earlier message and reply into the chat (teacher_messages is kept as it was).
-- Messages already answered count as read; unanswered student questions stay unread for staff.
INSERT INTO "chat_messages" ("id", "studentId", "senderId", "fromStaff", "body", "readAt", "createdAt")
SELECT 'tm' || md5("id" || ':body'), "studentId",
       CASE WHEN "sentById" IS NULL THEN "studentId" ELSE "sentById" END,
       "sentById" IS NOT NULL, "body", "repliedAt", "createdAt"
FROM "teacher_messages";

INSERT INTO "chat_messages" ("id", "studentId", "senderId", "fromStaff", "body", "readAt", "createdAt")
SELECT 'tm' || md5("id" || ':reply'), "studentId", "repliedById", "sentById" IS NULL, "reply", "repliedAt", "repliedAt"
FROM "teacher_messages"
WHERE "reply" IS NOT NULL AND "repliedAt" IS NOT NULL;
