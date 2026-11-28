import type { Artwork } from "./types";
const subjects = [
  ["🐱", "An orange cat"], ["🍌", "A banana"], ["⚽", "A football"], ["🐟", "A blue fish"], ["🚗", "A red car"], ["🐸", "A frog"],
  ["🍕", "A pizza"], ["🦒", "A giraffe"], ["🪑", "A wooden chair"], ["🍊", "An orange"], ["🌳", "A tree"], ["🐒", "A monkey with a long tail"],
  ["🥚", "An egg"], ["🧍", "A person's back"], ["👟", "Sports shoes"], ["👧", "A girl"], ["🎂", "A birthday cake"], ["👩‍🏫", "A teacher"],
  ["🏫", "A school"], ["🐈‍⬛", "A black cat"], ["🍔", "A hamburger"], ["📚", "Books"], ["🍎", "An apple"], ["🐘", "An elephant"],
  ["🍦", "An ice cream"], ["pizza-boy", "A boy eating pizza"], ["cat-chair", "A cat under a chair"], ["cat-bed", "A cat under a bed"], ["cat-bath", "A cat in a bath"], ["bag-ball", "A football in a schoolbag"],
  ["👨‍🍳", "A man cooking"], ["dad-reading", "A man reading"], ["🏊", "A man swimming"], ["bag-books", "Books in a schoolbag"], ["bag-apples", "Apples in a schoolbag"], ["📖", "An open book"],
];
/** The approved atlas uses an equal 6 × 6 grid, displayed with CSS without modifying the original image. */
export function starterArtwork(key: string): Artwork {
  const index = subjects.findIndex(([id]) => id === key);
  if (index < 0) throw new Error(`Missing Starters artwork: ${key}`);
  return { src: "/images/cambridge/starters/picture-atlas.png", alt: subjects[index][1], width: 1254, height: 1254, frame: { columns: 6, rows: 6, index, rowBounds: [0, 210, 435, 648, 854, 1063, 1254] } };
}
