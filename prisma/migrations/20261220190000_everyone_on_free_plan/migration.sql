-- Every account is on the free plan automatically. Existing students who never pressed
-- "Ücretsiz planı seç" are put on it now, except AP-track students (they keep the AP-only dashboard).
UPDATE "users" u
SET "planChosenAt" = CURRENT_TIMESTAMP
WHERE u."planChosenAt" IS NULL
  AND u."createdByTeacherId" IS NULL
  AND NOT EXISTS (SELECT 1 FROM "user_ap_exams" a WHERE a."userId" = u."id");
