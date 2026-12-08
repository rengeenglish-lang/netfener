-- AlterTable
ALTER TABLE "users" ADD COLUMN     "planChosenAt" TIMESTAMP(3);


-- Everyone who already has an account keeps working as before: they count as having chosen a plan.
UPDATE "users" SET "planChosenAt" = "createdAt" WHERE "planChosenAt" IS NULL;

-- Family Gold is now called Family / Friends.
UPDATE "products" SET "title" = 'Family / Friends', "updatedAt" = NOW() WHERE "slug" = 'plan-aile';
