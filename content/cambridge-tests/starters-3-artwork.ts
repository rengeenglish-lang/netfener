import type { Artwork } from "./types";
import { starterTwoArtwork } from "./starters-2-artwork";
const subjects = [
  ["🐢", "A turtle"], ["🧦", "Socks"], ["🐔", "A chicken"], ["🦆", "A duck"], ["🥕", "A carrot"],
  ["⌚", "A watch"], ["🍋", "A lemon"], ["👄", "A mouth"], ["🏞️", "A river"], ["🌍", "Land beside water"],
  ["🦷", "Teeth"], ["📱", "A phone"], ["✏️", "A pencil"], ["🐾", "A paw print"], ["🐕", "A dog"],
  ["🚌", "A bus"], ["🥪", "Sandwiches in a lunchbox"], ["🍰", "Cake in a lunchbox"], ["🍌", "Bananas in a lunchbox"], ["🛋️", "A book on a sofa"],
  ["🪑", "A book on a chair"], ["🛏️", "A book on a bed"], ["🏀", "A boy playing basketball"], ["🎾", "A boy playing tennis"], ["⚽", "A boy playing football"],
  ["🦎", "A green lizard"], ["🚶‍♀️", "A girl walking to school"], ["🐵", "A monkey"], ["🐟", "A fish"], ["🐸", "A frog"],
];
export function starterThreeArtwork(key: string): Artwork {
  const index = subjects.findIndex(([id]) => id === key);
  if (index < 0) return starterTwoArtwork(key);
  return { src: "/images/cambridge/starters/test3-picture-atlas.png", alt: subjects[index][1], width: 1024, height: 1536, frame: { columns: 5, rows: 6, index } };
}
