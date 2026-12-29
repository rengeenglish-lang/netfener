-- Where the user joins from, entered by them on the sign-up form. Empty for older accounts.
ALTER TABLE "users" ADD COLUMN "city" TEXT;
ALTER TABLE "users" ADD COLUMN "country" TEXT;
