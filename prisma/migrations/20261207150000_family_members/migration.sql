-- AlterEnum
ALTER TYPE "AuthTokenKind" ADD VALUE 'FAMILY_SWITCH';

-- AlterTable
ALTER TABLE "users" ADD COLUMN     "familyOwnerId" TEXT;

-- CreateIndex
CREATE INDEX "users_familyOwnerId_idx" ON "users"("familyOwnerId");

-- AddForeignKey
ALTER TABLE "users" ADD CONSTRAINT "users_familyOwnerId_fkey" FOREIGN KEY ("familyOwnerId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;


-- The Aile planı product, next to Başlangıç / Çırak / Uzman. It stays unpublished (not on sale) until its
-- price is set; the price is then published by a follow-up migration or in the admin panel.
INSERT INTO "products" ("id", "slug", "title", "category", "planTier", "basePrice", "salePrice", "isPublished", "displayOrder", "accessMonths", "shortDescription", "createdAt", "updatedAt")
VALUES ('product_plan_aile', 'plan-aile', 'Aile Planı', 'PLAN', 'AILE', 0, 0, false, 40, 12, 'Bir hesapta en fazla 3 aile üyesi; her biri kendi sınavı ve paneliyle. Speaking Club dahil; e-kitaplar ve canlı dersler dahil değildir.', NOW(), NOW())
ON CONFLICT ("slug") DO NOTHING;
