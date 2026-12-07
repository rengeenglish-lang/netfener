-- The ESOL exam row, so it appears wherever an exam is chosen (products, resources, blog, testimonials…).
-- A separate migration from the enum value: Postgres only allows a new enum value once it is committed.
INSERT INTO "exam_types" ("id", "code", "slug", "name", "shortDescription", "displayOrder", "active", "createdAt", "updatedAt")
VALUES ('exam_type_esol', 'ESOL', 'esol', 'ESOL (Cambridge English)', 'Cambridge English sınavları: Pre A1 Starters, A1 Movers, A2 Flyers, A2 Key ve B1 Preliminary.', 8, true, NOW(), NOW())
ON CONFLICT ("code") DO NOTHING;
