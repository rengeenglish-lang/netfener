# Cambridge YLE-style artwork review

105 existing image files replaced with original children's exam illustrations using the built-in ImageGen tool. The selected style uses clear dark outlines, simple flat colours, minimal shading and ordinary proportions. No photographic replacements are included.

| Level | Files | Contents |
| --- | ---: | --- |
| Starters | 22 | 17 complete scenes and five picture sheets |
| Movers | 42 | 25 writing scenes and 17 vocabulary sheets |
| Flyers | 41 | 25 three-panel stories and 16 vocabulary sheets |

The existing artwork placements are preserved: 165 Starters, 425 Movers and 625 Flyers placements. Flyers also reuses Movers vocabulary. The Starters emoji backlog and newer listening tasks that never had authored artwork remain separate.

## Review

[Open the full image gallery](index.html). The final PNGs are in [public/images/cambridge](../../public/images/cambridge).

## Full prompts and visual reviews

- [Starters: all 22 prompts, source paths, counts, crop and hotspot reviews](starters/manifest.json).
- [Movers: 25 writing prompts and reviews](movers/manifest.json).
- [Movers: 17 vocabulary output records](movers/vocabulary-manifest.json), with full prompt batches [1–3](movers/vocabulary-prompts-1.json), [4–6](movers/vocabulary-prompts-4.json), [7–9](movers/vocabulary-prompts-7.json), [10–12](movers/vocabulary-prompts-10.json), [13–15](movers/vocabulary-prompts-13.json) and [16–17](movers/vocabulary-prompts-16.json).
- [Flyers: all 41 prompts, story facts, cell meanings and accepted reviews](flyers/manifest.json).

## Integration

The current test content receives artwork through a separate enrichment layer. Original questions, answer keys, scripts, audio, timers and scoring inputs stay intact. The regression fixture fingerprints all 75 current young-learner tests after removing visual metadata. Image checks validate every referenced PNG and crop.

Atlas pictures retain their proportions inside their cards. Illustrated three-picture stories use larger numbered panels above the answer box. Listening positions stay in visual metadata, independently of the original scene coordinates.

These are original Netfener practice illustrations.
