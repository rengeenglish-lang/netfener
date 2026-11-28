import type { Artwork } from "./types";
import { starterArtwork } from "./starters-artwork";

const subjects = [
  ["🚲", "A bicycle"], ["🐴", "A horse"], ["🐝", "A bee"], ["🍞", "Bread"], ["🦁", "A lion"],
  ["🎸", "A guitar"], ["🌙", "The moon"], ["💧", "A glass of water"], ["🦶", "Feet"], ["💛", "Yellow paint"],
  ["🌳", "A park"], ["🧢", "A blue cap"], ["🚆", "A passenger train"], ["👦", "A boy"], ["🧑", "An older boy"],
  ["🏠", "A house"], ["🥛", "A glass of milk"], ["🧃", "A juice carton"], ["🤖", "A toy robot"], ["🚂", "A toy train"],
  ["🚪", "Shoes next to a door"], ["🛏️", "Shoes under a bed"], ["🛁", "Shoes next to a bath"], ["🎹", "A grandmother playing the piano"], ["🍇", "Grapes"],
];
const extra = [
  ["🎨", "A grandmother painting"], ["📖", "A grandmother reading"], ["🍐", "A pear"],
  ["🧸", "A teddy bear"], ["🎂", "A birthday cupcake"], ["🎹", "A grandmother playing the piano"],
];
/** Test-specific pictures keep listening distractors faithful to their context. */
export function starterTwoArtwork(key: string): Artwork {
  const extraIndex = extra.findIndex(([id]) => id === key);
  if (extraIndex >= 0) return { src: "/images/cambridge/starters/test2-extra-atlas.png", alt: extra[extraIndex][1], width: 1536, height: 1024, frame: { columns: 3, rows: 2, index: extraIndex } };
  const index = subjects.findIndex(([id]) => id === key);
  if (index < 0) return starterArtwork(key);
  return { src: "/images/cambridge/starters/test2-picture-atlas.png", alt: subjects[index][1], width: 1254, height: 1254, frame: { columns: 5, rows: 5, index } };
}
