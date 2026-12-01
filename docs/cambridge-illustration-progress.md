# Cambridge illustrations — Starters first

Historical Starters checkpoint. The user subsequently requested Movers picture repairs on 1 December 2026 and then Flyers; see [the Movers checkpoint](cambridge-movers-illustration-progress.md) and [the Flyers checkpoint](cambridge-flyers-illustration-progress.md). The Starters items below remain a separate backlog.

Original priority at this checkpoint: finish Starters before starting Movers or Flyers. No deployment had been performed at this checkpoint.

Branch: codex/cambridge-illustrated-matching.

## Implemented locally

- Starters listening tests 1–5: all five name-matching scenes illustrated and hotspots aligned to reviewed artwork.
- Starters 2–4: all reading scenes, picture cards, word banks, listening choices and colouring targets connected to reviewed generated artwork. Positional distractors (shoes, books, hats) use context-specific pictures. Test 4 keeps its plain bed for spelling separate from its hat-on-bed listening choice.
- Starters 1: original generated park matching artwork, park counting scene, birthday kitchen and bedroom colouring scene.
- Starters 1: 36-cell original illustrated atlas; picture yes/no, spelling, word bank, listening short-answer prompts and all listening picture choices connected to artwork.
- Contextual listening pictures show cat under chair/bed/in bath, items inside schoolbags, and father's actions, rather than isolated object emoji.
- Shared line matching supports pointer drag, touch/tap, keyboard activation, Escape, undo, clear, unique target assignment and readonly scored answers.
- Colour activity supports choosing a question/colour and tapping an object. Current implementation places a colour marker on the object; it does not flood-fill the drawing.
- Legacy unillustrated content remains available. No answer keys changed.

## Verification

Browser manually verified dragging Ben to boy B, tap matching, keyboard reassignment, undo/clear/restore, and 390px viewport without overflow.
Full automated browser run was blocked by local Chromium launch restrictions. CUA in-app browser worked for matching, then timed out during picture-choice review.
TypeScript and ESLint passed. All 284 tests passed (279 existing Cambridge checks plus matching and four artwork tests). Artwork checks verify actual PNG dimensions, asset existence and hotspot bounds. Browser also verified audio playback (59.256 seconds for first clip), colour selection/undo and correct scoring (one correct colour yielded 1/20), readonly results, and reading parts 1, 3, 4, 5.

Test 4 listening Part 3 was also opened in the mobile browser: illustrated choices rendered and audio metadata loaded (1:17). Browser timed out during the subsequent count-image scroll check; final visual checks for Tests 2–4 remain.

## Remaining (do not describe all Starters as finished)

- Final visual check of adjusted atlas crop margins and phone layouts for reading/spelling cards. Audio metadata now preloads; playback verified.
- Verify touch dragging, reverse dragging, cancellation and readonly marking in browser.
- Illustrate/audit Starters reading tests 5–25 and remaining non-matching pictures in listening paper 5; source inventory has 60 scenes total across Starters and many standalone pictures.
- Keep illustrations faithful to actual questions and audio. Do not reuse a generic scene where counts, actions or relationships differ.
- Movers and Flyers have newer checkpoints linked above; the earlier deferral was superseded by the user's requests.

## Local commands

`node --import tsx --test tests/cambridge-tests.test.ts tests/cambridge-line-matching.test.ts tests/cambridge-artwork.test.ts`

`npx tsc --noEmit`

`npx eslint components/cambridge/*.tsx components/cambridge/line-matching.ts`

`NETFENER_E2E_BASE_URL=http://127.0.0.1:3100 npx playwright test e2e/cambridge-matching.spec.ts`

Avoid `npm run build` for casual validation: it includes `prisma migrate deploy`.
