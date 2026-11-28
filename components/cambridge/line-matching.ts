/** Join or toggle a pair, keeping every target assigned to at most one name. */
export function connectLine(value: readonly (string | undefined)[], index: number, tag: string) {
  const next = [...value];
  if (next[index] === tag) next[index] = undefined;
  else {
    next.forEach((target, i) => { if (target === tag) next[i] = undefined; });
    next[index] = tag;
  }
  return next;
}
