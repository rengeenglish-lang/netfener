import catalog from "@/public/images/cambridge/catalog.json";

/** Legacy content keys resolve to painted image cells; keys are never displayed as text. */
export const CAMBRIDGE_IMAGES = new Map(catalog.map((entry) => [entry.key, entry]));
const segmenter = new Intl.Segmenter("en", { granularity: "grapheme" });

export function pictureTokens(value: string): string[] {
  return Array.from(segmenter.segment(value), ({ segment }) => segment).filter((token) => token.trim());
}

export function pictureImage(value: string) {
  return CAMBRIDGE_IMAGES.get(value);
}
