-- Free tools a learner added to their menu from the catalogue.
CREATE TABLE "user_added_tools" (
    "userId" TEXT NOT NULL,
    "tool" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "user_added_tools_pkey" PRIMARY KEY ("userId","tool")
);

ALTER TABLE "user_added_tools" ADD CONSTRAINT "user_added_tools_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
