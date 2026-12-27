-- Encrypted copy of each code account's sign-in code, viewable by the Super Admin.
ALTER TABLE "users" ADD COLUMN "loginCodeSealed" TEXT;
