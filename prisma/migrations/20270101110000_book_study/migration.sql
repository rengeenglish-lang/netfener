-- Study marks and notes in the online book reader, and each learner's place in a book.
CREATE TABLE "book_page_studies" (
    "userId" TEXT NOT NULL,
    "bookSlug" TEXT NOT NULL,
    "page" INTEGER NOT NULL,
    "marks" JSONB NOT NULL,
    "note" TEXT,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "book_page_studies_pkey" PRIMARY KEY ("userId","bookSlug","page")
);
CREATE INDEX "book_page_studies_userId_updatedAt_idx" ON "book_page_studies"("userId", "updatedAt");
ALTER TABLE "book_page_studies" ADD CONSTRAINT "book_page_studies_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

CREATE TABLE "book_reading_states" (
    "userId" TEXT NOT NULL,
    "bookSlug" TEXT NOT NULL,
    "lastPage" INTEGER NOT NULL DEFAULT 0,
    "bookmarks" INTEGER[] DEFAULT ARRAY[]::INTEGER[],
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "book_reading_states_pkey" PRIMARY KEY ("userId","bookSlug")
);
ALTER TABLE "book_reading_states" ADD CONSTRAINT "book_reading_states_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
