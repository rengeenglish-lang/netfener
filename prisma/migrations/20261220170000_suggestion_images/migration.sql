-- Screenshots sent with suggestions; an hourly clean-up deletes them within 72 hours.
CREATE TABLE "suggestion_images" (
    "id" TEXT NOT NULL,
    "suggestionId" TEXT NOT NULL,
    "mime" TEXT NOT NULL,
    "bytes" BYTEA NOT NULL,
    "width" INTEGER NOT NULL,
    "height" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "suggestion_images_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "suggestion_images_createdAt_idx" ON "suggestion_images"("createdAt");
CREATE INDEX "suggestion_images_suggestionId_idx" ON "suggestion_images"("suggestionId");
ALTER TABLE "suggestion_images" ADD CONSTRAINT "suggestion_images_suggestionId_fkey" FOREIGN KEY ("suggestionId") REFERENCES "suggestions"("id") ON DELETE CASCADE ON UPDATE CASCADE;
