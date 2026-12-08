-- AlterTable
ALTER TABLE "plan_subscriptions" ADD COLUMN     "seats" INTEGER NOT NULL DEFAULT 1;


-- Plan line-up: Başlangıç leaves the shop (running subscriptions keep working), Çırak becomes Pro at
-- 4.500 TL, Uzman becomes Premium, and the Aile planı becomes Family Gold at 3.500 TL per person.
UPDATE "products" SET "isPublished" = false, "updatedAt" = NOW() WHERE "slug" = 'plan-baslangic';
UPDATE "products" SET "title" = 'Pro Planı', "basePrice" = 4500, "salePrice" = 4500, "updatedAt" = NOW() WHERE "slug" = 'plan-cirak';
UPDATE "products" SET "title" = 'Premium Planı', "updatedAt" = NOW() WHERE "slug" = 'plan-uzman';
UPDATE "products" SET "title" = 'Family Gold', "basePrice" = 3500, "salePrice" = 3500, "isPublished" = true, "accessMonths" = 4,
  "shortDescription" = 'Premium planın tüm özellikleri, ailedeki her kişi için. Kişi başına 3.500 TL.', "updatedAt" = NOW()
WHERE "slug" = 'plan-aile';

-- Every paid plan is monthly: one payment opens one month (the free plan is lifelong).
UPDATE "products" SET "accessMonths" = 1, "updatedAt" = NOW() WHERE "category" = 'PLAN';
