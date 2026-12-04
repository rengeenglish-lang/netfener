CREATE TYPE "ExamAccessScope" AS ENUM ('ALL', 'CAMBRIDGE_ONLY');
ALTER TABLE "users" ADD COLUMN "examAccessScope" "ExamAccessScope" NOT NULL DEFAULT 'ALL';
