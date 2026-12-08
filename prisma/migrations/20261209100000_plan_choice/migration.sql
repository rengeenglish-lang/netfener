-- AlterTable
ALTER TABLE "users" ADD COLUMN     "planChosenAt" TIMESTAMP(3);


-- Everyone who already has an account keeps working as before: they count as having chosen a plan.
UPDATE "users" SET "planChosenAt" = "createdAt" WHERE "planChosenAt" IS NULL;

-- Family Gold is now called Gold.
UPDATE "products" SET "title" = 'Gold', "updatedAt" = NOW() WHERE "slug" = 'plan-aile';
