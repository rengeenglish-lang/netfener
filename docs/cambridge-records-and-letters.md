# Cambridge records and letter tiles

## Student flow

- Spelling (`spell`) tasks use shuffled letter tiles. Drag from the bank into a box, drag between boxes to swap, or tap/activate a bank letter to fill the next empty box. Activate a filled box to return its letter. Clear word resets the answer. Duplicate letters are separately counted. All buttons support keyboard activation; touch targets are at least 44px.
- Short-answer, open-cloze and free writing tasks retain typed answers. Free writing is not automatically marked.
- Finish shows results immediately and attempts to save. Signed-in active users get an immutable server-scored result. Guest users can sign in in a separate tab and retry without leaving their result page. Failed saves show a retry option rather than claiming success.
- Dashboard and progress report link to `/dashboard/cambridge`. The paginated history shows test, paper, completion time, score and young-learner shields. Detail pages show submitted answers, correct answers, per-part scores and unscored writing.
- New attempts only: historical Cambridge work was not persisted and cannot be reconstructed. In-progress answers are still held in the current browser page; this change does not add draft autosave.

## Storage and access

Migration: `20261129120000_cambridge_attempts`. Apply through the existing migration/release workflow before enabling the new dashboard pages in production.

A dedicated model is needed because existing PracticeSubmission requires a course enrollment and teacher review, diagnostic attempts belong to the diagnostic question engine, and EnglishPlacement represents CEFR placement. None represents standalone Cambridge test papers.

Server action authenticates the active student, validates bounded input, resolves the real test/paper and recomputes marks. Client-submitted scores/student IDs are discarded. Unique `(userId, attemptKey)` plus immutable upsert makes retries idempotent. Both history and detail queries scope by authenticated user ID. Answers and scored snapshots remain available if source content changes later.

## Validation

- 311 Cambridge tests pass, including tile inventory for all existing spelling words, duplicate/reordered/replaced tiles, forged scores, malformed input, writing preservation and invalid choice indices.
- TypeScript, targeted ESLint and Prisma schema validation pass.
- Local PostgreSQL initialization was blocked by macOS shared-memory permissions. The migration and authenticated database round trip have not been exercised against a running database.
- Browser verification could not complete: browser navigation timed out and the local Next.js server reported ENOSPC while compiling. Full pointer/touch and saved-history browser checks remain required in a working preview environment.
- No production migration or deployment performed.
