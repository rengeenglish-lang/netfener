import type { Artwork } from "./types";
import { starterTwoArtwork } from "./starters-2-artwork";
const subjects = [["🐻", "A bear"], ["🍓", "A strawberry"], ["✈️", "An airplane"], ["🐙", "An octopus"], ["👕", "A T-shirt"], ["🐍", "A snake"], ["🥚", "An egg"], ["🐯", "A tiger"], ["🛏️", "A bed"], ["🍉", "A watermelon"], ["🐊", "A crocodile with a long tail"], ["💧", "Water"], ["☀️", "The sun"], ["🐦", "A bird"], ["📚", "Books"], ["🪑", "A chair"], ["👴", "A grandfather"], ["🐄", "A cow"], ["🦓", "A zebra"], ["🍚", "Rice"], ["🍗", "Chicken"], ["hat-bed", "A hat on a bed"], ["hat-car", "A hat in a car"], ["hat-chair", "A hat on a chair"], ["🎸", "A child playing guitar"], ["🚴", "A child riding a bicycle"], ["🏊", "A child swimming"], ["🦆", "One duck"], ["🦆🦆", "Two ducks"], ["🦆🦆🦆", "Three ducks"]];
export function starterFourArtwork(key: string): Artwork {
 const index = subjects.findIndex(([id]) => id === key);
 if (index < 0) return starterTwoArtwork(key);
 return {src: "/images/cambridge/starters/test4-picture-atlas.png", alt: subjects[index][1], width: 1024, height: 1536, frame: {columns: 5, rows: 6, index}};
}
