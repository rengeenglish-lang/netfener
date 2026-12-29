-- The AP dashboard tour opens by itself on a user's first three visits.
ALTER TABLE "users" ADD COLUMN "apTourAutoCount" INTEGER NOT NULL DEFAULT 0;
ALTER TABLE "users" ADD COLUMN "apTourAutoAt" TIMESTAMP(3);
