-- Staff can start a conversation with a student (sentById set); the student answers in "reply".
ALTER TABLE "teacher_messages" ADD COLUMN "sentById" TEXT;
ALTER TABLE "teacher_messages" ADD CONSTRAINT "teacher_messages_sentById_fkey" FOREIGN KEY ("sentById") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
