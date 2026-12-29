# Cambridge practice artwork

Original generated gouache illustrations for Netfener practice questions, stored locally as optimized WebP sheets. These are independent practice materials, not official Cambridge examination artwork.

`catalog.json` resolves legacy picture keys to an image sheet and exact crop rectangle. The keys remain in the question data for compatibility; the UI never renders them as emoji. Compound keys preserve all subjects and repeated objects.

Run `node scripts/cambridge-images/bounds.cjs` after replacing a sheet to recalculate crop rectangles. Sheets 8 and 11 have custom row layouts because the final rows are partly empty. Clocks use exact vector diagrams in `Illustration.tsx` so time choices are mathematically correct.
