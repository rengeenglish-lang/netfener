import { order } from "./scoring";

export function shuffledLetters(word: string, seed: string) {
  const letters = [...word];
  let result = order(letters.length, seed).map(i => letters[i]);
  // Repeated letters can still produce the answer despite a different index order.
  if (result.join("") === word && new Set(letters).size > 1) {
    result = [...letters.slice(1), letters[0]];
  }
  return result;
}

export function availableLetters(letters: string[], value: string) {
  const used = [...value].filter(c => c !== " ");
  return letters.map(letter => {
    const index = used.indexOf(letter);
    if (index < 0) return true;
    used.splice(index, 1);
    return false;
  });
}

export function placeLetter(letters: string[], value: string, source: { bank: number } | { slot: number }, target: number) {
  if (!Number.isInteger(target) || target < 0 || target >= letters.length) return value;
  const slots = Array.from({ length: letters.length }, (_, i) => value[i] ?? " ");
  if ("bank" in source) {
    if (!availableLetters(letters, value)[source.bank]) return value;
    slots[target] = letters[source.bank];
  } else {
    if (!slots[source.slot] || slots[source.slot] === " ") return value;
    [slots[target], slots[source.slot]] = [slots[source.slot], slots[target]];
  }
  return slots.join("").trimEnd();
}
