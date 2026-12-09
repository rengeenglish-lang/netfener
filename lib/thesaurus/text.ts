export function normaliseThesaurusQuery(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/[’`]/g, "'")
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ")
    .slice(0, 80);
}

export function wordNetShard(value: string) {
  const word = normaliseThesaurusQuery(value);
  const prefix = [...word].filter((character) => character >= "a" && character <= "z").slice(0, 2).join("");
  return `${prefix}__`.slice(0, 2);
}

/**
 * Where the WordNet shards are served from. They live in this repo's data/wordnet folder and are
 * read through jsDelivr at a pinned commit, so lookups do not run on or get billed by Vercel. Pin a
 * new commit here whenever the dataset is rebuilt.
 */
export const WORDNET_BASE_URL =
  process.env.NEXT_PUBLIC_WORDNET_BASE_URL ??
  "https://cdn.jsdelivr.net/gh/rengeenglish-lang/netfener@7c6845d844a6a4fe2df0804561a940126ef2ceaf/data/wordnet";
