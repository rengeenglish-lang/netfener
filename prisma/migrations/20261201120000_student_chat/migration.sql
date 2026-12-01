ALTER TABLE users ADD COLUMN "chatAvailable" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE teacher_messages ADD COLUMN "recipientId" TEXT REFERENCES users(id) ON DELETE CASCADE ON UPDATE CASCADE,
 ADD COLUMN "conversationKey" TEXT, ADD COLUMN "studentReadAt" TIMESTAMP(3), ADD COLUMN "recipientReadAt" TIMESTAMP(3), ADD COLUMN "staffReadAt" TIMESTAMP(3), ADD COLUMN "lastMessageAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;
UPDATE teacher_messages SET "lastMessageAt"=COALESCE("repliedAt","createdAt");
CREATE UNIQUE INDEX "teacher_messages_conversationKey_key" ON teacher_messages("conversationKey");
CREATE INDEX "teacher_messages_recipientId_lastMessageAt_idx" ON teacher_messages("recipientId","lastMessageAt");
CREATE INDEX "teacher_messages_lastMessageAt_idx" ON teacher_messages("lastMessageAt");
CREATE TABLE chat_entries (id TEXT PRIMARY KEY, "threadId" TEXT NOT NULL REFERENCES teacher_messages(id) ON DELETE CASCADE ON UPDATE CASCADE, "senderId" TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE ON UPDATE CASCADE, body TEXT NOT NULL CHECK(length(body) BETWEEN 1 AND 4000), "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE INDEX "chat_entries_threadId_createdAt_idx" ON chat_entries("threadId","createdAt");
CREATE INDEX "chat_entries_senderId_createdAt_idx" ON chat_entries("senderId","createdAt");
CREATE TABLE chat_blocks ("blockerId" TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE ON UPDATE CASCADE, "blockedId" TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE ON UPDATE CASCADE, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, PRIMARY KEY("blockerId","blockedId"), CHECK("blockerId"<>"blockedId"));
CREATE TABLE chat_reports (id TEXT PRIMARY KEY, "threadId" TEXT NOT NULL REFERENCES teacher_messages(id) ON DELETE CASCADE ON UPDATE CASCADE, "reporterId" TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE ON UPDATE CASCADE, reason TEXT NOT NULL, resolved BOOLEAN NOT NULL DEFAULT false, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, UNIQUE("threadId","reporterId"));
CREATE INDEX "chat_reports_resolved_createdAt_idx" ON chat_reports(resolved,"createdAt");
