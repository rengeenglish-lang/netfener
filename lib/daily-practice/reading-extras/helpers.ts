/**
 * Fun extras for a reading lesson: picture slides (a cover plus one illustrated slide per paragraph)
 * and discussion questions. Pictures are emoji scenes, so they work without image files.
 */
export type ReadingExtras = {
  cover: string;
  slides: { picture: string; headline: string }[];
  discussion: string[];
};

/** rx(coverPicture, [[picture, headline] × 3 — one per paragraph], [discussion questions]) */
export const rx = (cover: string, slides: [string, string][], discussion: string[]): ReadingExtras => ({
  cover,
  slides: slides.map(([picture, headline]) => ({ picture, headline })),
  discussion,
});
