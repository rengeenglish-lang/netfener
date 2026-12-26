ALTER TABLE "users" ADD COLUMN "loginCodeHash" TEXT,
ADD COLUMN "adminManaged" BOOLEAN NOT NULL DEFAULT false;

CREATE UNIQUE INDEX "users_loginCodeHash_key" ON "users"("loginCodeHash");
