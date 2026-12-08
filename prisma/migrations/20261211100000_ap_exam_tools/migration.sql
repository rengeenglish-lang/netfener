-- AlterTable
ALTER TABLE "ap_attempts" ADD COLUMN     "breakEndsAt" TIMESTAMP(3);

-- AlterTable
ALTER TABLE "ap_mock_questions" ADD COLUMN     "imageId" TEXT,
ADD COLUMN     "stimulus" TEXT,
ADD COLUMN     "stimulusImageId" TEXT;

-- AlterTable
ALTER TABLE "ap_mocks" ADD COLUMN     "breakMinutes" INTEGER NOT NULL DEFAULT 10,
ADD COLUMN     "reference" TEXT,
ADD COLUMN     "referenceImageId" TEXT;

-- CreateTable
CREATE TABLE "ap_images" (
    "id" TEXT NOT NULL,
    "mockId" TEXT NOT NULL,
    "uploaderId" TEXT NOT NULL,
    "mime" TEXT NOT NULL,
    "alt" TEXT NOT NULL DEFAULT '',
    "bytes" BYTEA NOT NULL,
    "width" INTEGER NOT NULL,
    "height" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ap_images_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ap_accommodations" (
    "userId" TEXT NOT NULL,
    "extraTimePercent" INTEGER NOT NULL DEFAULT 0,
    "textToSpeech" BOOLEAN NOT NULL DEFAULT false,
    "updatedById" TEXT,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ap_accommodations_pkey" PRIMARY KEY ("userId")
);

-- CreateIndex
CREATE INDEX "ap_images_mockId_idx" ON "ap_images"("mockId");

-- AddForeignKey
ALTER TABLE "ap_images" ADD CONSTRAINT "ap_images_mockId_fkey" FOREIGN KEY ("mockId") REFERENCES "ap_mocks"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ap_images" ADD CONSTRAINT "ap_images_uploaderId_fkey" FOREIGN KEY ("uploaderId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ap_accommodations" ADD CONSTRAINT "ap_accommodations_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

