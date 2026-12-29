-- Pre-AP Psychology: a preparation course before AP Psychology. College Board has no official
-- Pre-AP Psychology course; schools teach one, so teachers can build mocks for it.
INSERT INTO "ap_subjects" ("id", "slug", "name", "isMath", "category", "sortOrder") VALUES
  ('pre-ap-psychology', 'pre-ap-psychology', 'Pre-AP Psychology', false, 'Pre-AP', 475)
ON CONFLICT ("slug") DO NOTHING;
