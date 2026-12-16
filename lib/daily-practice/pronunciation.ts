/** Plain helpers for read-aloud and the pronunciation check (no React, so they're easy to test). */

/** Lesson text marks target words as *word*; the voice should not read the stars. */
export function speakable(text: string) {
  return text.replace(/^INCORRECT:\s*/, "").replace(/\*/g, "").replace(/\s+/g, " ").trim();
}

const NUMBERS: Record<string, string> = { zero: "0", one: "1", two: "2", three: "3", four: "4", five: "5", six: "6", seven: "7", eight: "8", nine: "9", ten: "10", eleven: "11", twelve: "12", twenty: "20", thirty: "30", hundred: "100" };

/** Words to compare: lower case, no punctuation, contractions and number words evened out. */
export function wordsOf(text: string): string[] {
  return speakable(text)
    .toLowerCase()
    .replace(/[’‘`]/g, "'")
    .replace(/[^a-z0-9'\s-]/g, " ")
    .replace(/-/g, " ")
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => NUMBERS[w] ?? w.replace(/^'+|'+$/g, ""));
}

/**
 * Which words of the target sentence were heard, in order (longest common subsequence), and the
 * share of target words matched. Small differences like "it's"/"it is" count as a match.
 */
export function comparePronunciation(target: string, heard: string) {
  const expand = (ws: string[]) => ws.flatMap((w) => ({ "it's": ["it", "is"], "i'm": ["i", "am"], "don't": ["do", "not"], "can't": ["can", "not"], "won't": ["will", "not"], "isn't": ["is", "not"], "i've": ["i", "have"], "you're": ["you", "are"], "we're": ["we", "are"], "they're": ["they", "are"], "that's": ["that", "is"], "there's": ["there", "is"], "didn't": ["did", "not"], "doesn't": ["does", "not"], "i'll": ["i", "will"] }[w] ?? [w]));
  const targetWords = wordsOf(target);
  const t = targetWords.map((w) => expand([w]));
  const h = expand(wordsOf(heard));
  const flatT = t.flat();
  const n = flatT.length, m = h.length;
  const dp = Array.from({ length: n + 1 }, () => new Array<number>(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) dp[i][j] = flatT[i] === h[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
  const hit = new Array<boolean>(n).fill(false);
  for (let i = 0, j = 0; i < n && j < m;) {
    if (flatT[i] === h[j]) { hit[i] = true; i++; j++; } else if (dp[i + 1][j] >= dp[i][j + 1]) i++; else j++;
  }
  // Back to the target's own words: a word counts when all its parts were heard.
  let k = 0;
  const matched = t.map((parts) => { const ok = parts.every((_, p) => hit[k + p]); k += parts.length; return ok; });
  const score = targetWords.length ? Math.round((matched.filter(Boolean).length / targetWords.length) * 100) : 0;
  return { matched, score };
}
