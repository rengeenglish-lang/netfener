# Cambridge illustrations — Starters first

Branch: `codex/netfener-dashboard-release`.

This release combines the completed Starters work with the newer [Movers](cambridge-movers-illustration-progress.md) and [Flyers](cambridge-flyers-illustration-progress.md) releases.

## Completed scope

- All 25 existing Starters Reading & Writing papers now use reviewed generated artwork for their scenes, picture cards and word banks.
- All five existing Starters Listening papers now have illustrated matching scenes, picture choices, short-answer prompts and colouring targets. Tests 6–25 currently have Reading & Writing only; no additional listening papers were invented.
- This batch completes Tests 5–25 and the remaining non-matching illustrations in Listening Test 5. Tests 1–4 and the shared interactive matching implementation were already committed and deployed in `ea2a14e`.
- The 21 new scene sheets contain two independently displayed panels each. Shared picture and word-bank atlases reuse isolated objects; contextual listening alternatives remain distinct.
- Test 5 colouring hotspots align with the boat in the sea, boat on sand, fish, cap, ball, bird and T-shirt.
- Shared line matching retains pointer drag, touch/tap, keyboard activation, Escape, undo, clear, unique target assignment and readonly scored answers.
- Colour activity places a selected colour marker on an object; it does not flood-fill the drawing.
- Questions, answers, scoring data and audio scripts are unchanged. This Starters batch does not alter Movers or Flyers content.

## Assets and reproducibility

Generated with the built-in image-generation tool. Project assets are in `public/images/cambridge/starters/`; original generated files remain in the Codex image directory.

`scripts/cambridge/illustration-prompts.json` stores scene/atlas prompts and correction briefs. `reused-artwork.json` records reusable earlier artwork; `scene-descriptions.json` stores accessible scene descriptions.

Run `python3 scripts/cambridge/build-artwork-catalog.py` to regenerate `content/cambridge-tests/starters-complete-artwork.ts`. Dimensions are read from the actual PNG headers.

## Verification — 2026-11-29

- 305 Cambridge tests pass: 279 existing checks, one matching test and 25 artwork tests.
- Artwork checks cover asset existence, actual PNG dimensions, atlas frame indices, hotspot bounds and required artwork coverage across all Starters tests.
- TypeScript and targeted ESLint pass; `git diff --check` passes.
- Runtime comparison of Tests 5–25 against their pre-edit data confirms unchanged questions, answers, scripts and scoring data (excluding visual scene/artwork fields).
- New scene sheets and atlases were visually reviewed against the questions. Corrections include a pair of boots, a flying bird for the verb “fly”, and Test 16's fish in the sea.
- Local Test 25 introduction rendered successfully. Browser-control timed out on Start and then disconnected; a complete new interactive/mobile browser pass was not completed.
- Earlier batch browser checks covered matching, keyboard reassignment, undo/clear, a 390px layout, audio playback, colouring/scoring and selected reading parts. These do not substitute for a new end-to-end review of every test.

## Release status

This batch is for a local commit only. It has not been pushed or deployed. No database migrations are required.

## Local checks

```sh
node --import tsx --test tests/cambridge-tests.test.ts tests/cambridge-line-matching.test.ts tests/cambridge-artwork.test.ts
npx tsc --noEmit
npx eslint components/cambridge/Pictures.tsx content/cambridge-tests/starters-*.ts tests/cambridge-artwork.test.ts
```

Avoid `npm run build` for casual validation: it includes `prisma migrate deploy`.
