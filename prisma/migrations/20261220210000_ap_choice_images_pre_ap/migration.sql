-- Answer choices can carry an image each (e.g. "which of these could be the graph of f?").
ALTER TABLE "ap_mock_questions" ADD COLUMN "choiceImageIds" JSONB;

-- College Board Pre-AP courses, so teachers can build mocks for their Pre-AP classes.
INSERT INTO "ap_subjects" ("id", "slug", "name", "isMath", "category", "sortOrder") VALUES
  ('pre-ap-algebra-1', 'pre-ap-algebra-1', 'Pre-AP Algebra 1', true, 'Pre-AP', 400),
  ('pre-ap-geometry', 'pre-ap-geometry', 'Pre-AP Geometry with Statistics', true, 'Pre-AP', 410),
  ('pre-ap-algebra-2', 'pre-ap-algebra-2', 'Pre-AP Algebra 2', true, 'Pre-AP', 420),
  ('pre-ap-biology', 'pre-ap-biology', 'Pre-AP Biology', false, 'Pre-AP', 430),
  ('pre-ap-chemistry', 'pre-ap-chemistry', 'Pre-AP Chemistry', true, 'Pre-AP', 440),
  ('pre-ap-physics', 'pre-ap-physics', 'Pre-AP Physics', true, 'Pre-AP', 445),
  ('pre-ap-english-1', 'pre-ap-english-1', 'Pre-AP English 1', false, 'Pre-AP', 450),
  ('pre-ap-english-2', 'pre-ap-english-2', 'Pre-AP English 2', false, 'Pre-AP', 460),
  ('pre-ap-world-history', 'pre-ap-world-history', 'Pre-AP World History and Geography', false, 'Pre-AP', 470),
  ('pre-ap-visual-arts', 'pre-ap-visual-arts', 'Pre-AP Visual Arts', false, 'Pre-AP', 480),
  ('pre-ap-music', 'pre-ap-music', 'Pre-AP Music', false, 'Pre-AP', 490),
  ('pre-ap-dance', 'pre-ap-dance', 'Pre-AP Dance', false, 'Pre-AP', 500),
  ('pre-ap-theatre', 'pre-ap-theatre', 'Pre-AP Theatre', false, 'Pre-AP', 510)
ON CONFLICT ("slug") DO NOTHING;
