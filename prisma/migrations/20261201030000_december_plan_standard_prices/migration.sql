-- Owner-authorized standard plan prices. The December discount is calculated by
-- the calendar-bound pricing rule, so these prices remain valid after it ends.
-- Existing orders and payment snapshots are deliberately untouched.
UPDATE "products" AS p
SET "basePrice" = v.amount,
    "salePrice" = v.amount,
    "updatedAt" = now()
FROM (VALUES
  ('BASLANGIC', 2600.00),
  ('CIRAK', 5000.00),
  ('UZMAN', 9000.00)
) AS v(tier, amount)
WHERE p."category" = 'PLAN'::"ProductCategory"
  AND p."planTier" = v.tier::"PlanTier";
