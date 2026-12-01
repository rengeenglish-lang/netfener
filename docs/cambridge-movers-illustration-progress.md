# Cambridge Movers pictures — 1 December 2026

The user requested Movers picture repairs after the December advertisement update. This supersedes the earlier Starters-first ordering; it does not mark the unfinished Starters or Flyers work as complete.

## Coverage

- All 25 Movers Reading & Writing tests are connected through `withMoversArtwork`.
- Each test has eight illustrated definition choices, eight illustrated story word-bank choices, and one complete writing scene: 400 vocabulary placements and 25 writing scenes in total.
- Vocabulary artwork is keyed by the exact word, not the emoji. Leading-article aliases can share the same picture; different meanings and singular/plural forms retain separate pictures.
- Vocabulary atlases use reviewed 4 × 4 cells. Writing scenes use the full image with no crop. Existing shared picture components render both formats.
- All illustrations are original practice artwork generated with the built-in ImageGen tool. They are not official Cambridge materials.
- No questions, answer keys, story text, writing prompts, samples, scoring, timers or audio were changed. Movers currently contains Reading & Writing only.

## Verification

The regression fixture stores the pre-illustration SHA-256 fingerprint of each complete test after artwork fields are removed. The artwork test compares all 25 fingerprints, requires all 425 picture placements, checks actual PNG dimensions and atlas bounds, and distinguishes words that previously shared ambiguous emoji.

Generation prompts and the scene-by-scene visual audit are saved in the workspace's `output/cambridge-movers` folder. Every writing scene was checked against its questions and sample answer, including exact object counts, actions and spatial relationships. Vocabulary atlases were inspected cell by cell.

All 311 Cambridge checks passed, including the 27 new Movers coverage and immutability checks. TypeScript, targeted ESLint and `git diff --check` passed. Browser review verified desktop atlas crops, Part 3 story word banks and the full Part 6 writing scene; a 390 px phone viewport showed no horizontal overflow and retained the complete scene. Production rollout is verified separately after deployment.

## Maintenance

The two JSON artwork maps live beside the Movers test definitions; files live in `public/images/cambridge/movers`. Add exact word keys when adding new vocabulary. Keep distinct pictures for different meanings, even when an emoji happens to be shared. Any new or changed writing question requires checking its scene against the answer and sample before updating the fingerprint fixture.

Avoid running `npm run build` casually: it includes `prisma migrate deploy`. The picture change needs no database migration.
