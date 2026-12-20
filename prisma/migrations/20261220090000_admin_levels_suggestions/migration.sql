-- Level 3 admins (AP section only).
ALTER TYPE "UserRole" ADD VALUE IF NOT EXISTS 'AP_ADMIN';

ALTER TABLE "users" ADD COLUMN "alsoTeaches" BOOLEAN NOT NULL DEFAULT false;

CREATE TABLE "suggestions" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "role" "UserRole" NOT NULL,
    "body" TEXT NOT NULL,
    "page" TEXT,
    "readAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "suggestions_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "suggestions_createdAt_idx" ON "suggestions"("createdAt");
ALTER TABLE "suggestions" ADD CONSTRAINT "suggestions_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- The owner's account is the Super Admin.
UPDATE "users" SET "role" = 'SUPER_ADMIN' WHERE lower("email") = 'cansnicel@gmail.com';
