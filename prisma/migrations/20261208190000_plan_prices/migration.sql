-- Monthly prices: Pro 3.500 TL, Premium 4.500 TL, Family Gold 3.200 TL per person (at least two people).
UPDATE "products" SET "basePrice" = 3500, "salePrice" = 3500, "updatedAt" = NOW() WHERE "slug" = 'plan-cirak';
UPDATE "products" SET "basePrice" = 4500, "salePrice" = 4500, "updatedAt" = NOW() WHERE "slug" = 'plan-uzman';
UPDATE "products" SET "basePrice" = 3200, "salePrice" = 3200,
  "shortDescription" = 'Premium planın tüm özellikleri, ailedeki her kişi için. Kişi başı 3.200 TL / ay, en az 2 kişi.', "updatedAt" = NOW()
WHERE "slug" = 'plan-aile';
