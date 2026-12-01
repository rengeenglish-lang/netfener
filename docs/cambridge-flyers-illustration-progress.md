# Cambridge Flyers pictures — 1 December 2026

The user requested Flyers picture repairs after Movers was published and verified. The unfinished Starters backlog remains separate.

## Coverage

- All 25 Flyers Reading & Writing tests use `withFlyersArtwork`.
- Each test has 14 illustrated definition choices, eight story word-bank choices and three ordered writing-story panels: 550 vocabulary placements and 75 story panels, or 625 picture placements overall.
- Semantic review reuses 141 exact word aliases from the Movers artwork for 224 placements. The remaining 260 aliases represent 256 new concepts, held in 16 reviewed 4 × 4 atlases.
- Each writing story has one 2 × 2 sheet: panel 1 top-left, panel 2 top-right, panel 3 bottom-left. The unused fourth cell is not rendered. Characters, props and clothing remain consistent within each story.
- Framed picture cards retain visible 1–2–3 badges and include the picture number in their accessible name. All original panel labels and ordering are preserved.
- Atlas backgrounds use Next image optimization at the size needed for their cards, retaining the original crop coordinates. A local Flyers 1 Part 1 measurement reduced its nine image-sheet responses from 23,806,908 raw PNG bytes to 1,044,150 WebP bytes (95.61% smaller); all nine optimized responses returned HTTP 200. Desktop, phone and existing Starters crops were visually checked after this delivery change.
- The pictures follow the actual sample answers rather than ambiguous emoji: chemist means a pharmacist person, rings means Saturn's rings, trunk means a storage chest, mouse means a computer device and lift means an elevator.
- No questions, answer keys, story text, writing samples, scoring, timers or audio changed. Flyers currently contains Reading & Writing only.
- Artwork was generated with the built-in ImageGen tool and reviewed cell by cell. These are original Netfener practice illustrations.

## Verification

The regression fixture stores each original test's SHA-256 fingerprint after removing artwork fields. Tests require every picture placement, actual PNG dimensions, frame bounds, exact story order, semantic distinctions and immutable enrichment. They also protect the reused-picture count and all 401 exact word strings.

Browser review verified the three numbered story panels on desktop and a 390 px phone viewport with no horizontal overflow. A local writing answer was submitted and compared with the original sample; the writing checklist and result flow were preserved.

All 338 Cambridge checks passed, including the 27 new Flyers coverage, context and immutability checks and all Movers/Starters regressions. TypeScript, targeted ESLint and `git diff --check` passed.

Published to `netfener.com` from commit `8595a94c9fc3e47081da09a1a97058528bf3f4e4`, deployment `dpl_6QGEGqRcWLy2BbNye8Gb95Ubcx1o` (READY). Flyers tests 1 and 25 and Movers test 1 returned HTTP 200 with their artwork references. The live test 25 browser review showed all 14 optimized vocabulary cards and all three numbered sunflower-story panels on a 390 px phone viewport with no horizontal overflow. The reviewed runtime sample contained only pre-existing pg SSL-mode future-version warnings, with no application exception observed.

## Maintenance

The two artwork JSON maps live beside the Flyers test definitions. New files live in `public/images/cambridge/flyers`; intentionally reused vocabulary references the Movers folder. Generation prompts, reviewed facts and source manifests are saved in the workspace's `output/cambridge-flyers` folder.

Keep semantic word keys exact, retain all three writing labels, and review story causes and endings against the sample before replacing a picture. Do not expose the unused fourth atlas cell. Avoid casual `npm run build`: it includes `prisma migrate deploy`; picture changes need no migration.
