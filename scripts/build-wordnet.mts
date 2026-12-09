/**
 * Builds the Netfener Thesaurus data (data/wordnet/*.json + meta.json) from Princeton WordNet 3.1.
 *
 *   npx tsx scripts/build-wordnet.mts <path to WordNet 3.1 dict/>
 *
 * The dict folder is the npm package wordnet-db@3.1.x (package/dict): data.*, index.* and
 * index.sense. For each headword:
 *   - senses come in WordNet's own order (most frequent first, from index.<pos>), and the parts of
 *     speech are ordered by how often the word is used as each (corpus tag counts in index.sense),
 *     so "happy" starts with "enjoying or showing joy" and "went" with the verb "go";
 *   - synonyms ("s") are the sense's own words plus, for adjectives, its "similar to" and
 *     "see also" words (WordNet keeps most adjective synonyms there: happy -> glad, joyful ...).
 *     Some "see also" words are only loosely related (crucial -> polar); WordNet encodes them
 *     the same way as true synonyms, so they cannot be told apart from the data alone;
 *   - antonyms ("a") are the word's direct antonyms, and for satellite adjectives the antonyms of
 *     their head adjective (crucial -> unimportant). WordNet's antonym pointers always name a
 *     word, so a satellite takes every antonym its head has;
 *   - related words ("r") are broader/narrower terms, word-family links and "see also" words;
 *   - "d" is the definition and "e" the quoted examples.
 * Shards are keyed by the first two letters (lib/thesaurus/text.ts, wordNetShard).
 */
import { mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { normaliseThesaurusQuery, wordNetShard } from "../lib/thesaurus/text";

type Pos = "noun" | "verb" | "adjective" | "adverb";
type Sense = { p: Pos; d: string; s: string[]; a?: string[]; r?: string[]; e?: string[] };
type Pointer = { symbol: string; offset: string; pos: string; source: number; target: number };
type Synset = { key: string; type: string; words: string[]; pointers: Pointer[]; gloss: string };

const FILE_POS = { noun: "noun", verb: "verb", adj: "adjective", adv: "adverb" } as const;
const POS_LETTER: Record<string, Pos> = { n: "noun", v: "verb", a: "adjective", s: "adjective", r: "adverb" };
const SENSE_KEY_POS: Record<string, Pos> = { "1": "noun", "2": "verb", "3": "adjective", "4": "adverb", "5": "adjective" };
const POS_TIE: Pos[] = ["noun", "verb", "adjective", "adverb"];
const MAX_SYNONYMS = 16;
const MAX_RELATED = 20;

const dict = process.argv[2];
if (!dict) throw new Error("usage: npx tsx scripts/build-wordnet.mts <wordnet dict dir>");
const out = "data/wordnet";

/** WordNet lemma -> how the site shows and indexes it. */
const word = (lemma: string) => normaliseThesaurusQuery(lemma.replace(/\((a|p|ip)\)$/, ""));
const synsetKey = (pos: string, offset: string) => `${pos === "s" ? "a" : pos}:${offset}`;

async function lines(file: string) {
  return (await readFile(join(dict, file), "utf8")).split("\n").filter((line) => line && !line.startsWith("  "));
}

/** data.<pos>: every synset with its words, pointers and gloss. */
async function readSynsets() {
  const synsets = new Map<string, Synset>();
  for (const file of Object.keys(FILE_POS)) {
    for (const line of await lines(`data.${file}`)) {
      const [head, ...glossParts] = line.split(" | ");
      const f = head.trim().split(" ");
      const offset = f[0];
      const type = f[2];
      const wordCount = parseInt(f[3], 16);
      const words = Array.from({ length: wordCount }, (_, i) => word(f[4 + i * 2]));
      let i = 4 + wordCount * 2;
      const pointerCount = parseInt(f[i++], 10);
      const pointers: Pointer[] = [];
      for (let k = 0; k < pointerCount; k++, i += 4) {
        const st = f[i + 3];
        pointers.push({ symbol: f[i], offset: f[i + 1], pos: f[i + 2], source: parseInt(st.slice(0, 2), 16), target: parseInt(st.slice(2), 16) });
      }
      synsets.set(synsetKey(type, offset), { key: synsetKey(type, offset), type, words, pointers, gloss: glossParts.join(" | ").trim() });
    }
  }
  return synsets;
}

/** A gloss is `definition; "example"; "example"`. */
function splitGloss(gloss: string) {
  const examples = [...gloss.matchAll(/"([^"]+)"/g)].map((m) => m[1].trim()).filter(Boolean);
  const definition = gloss.replace(/;?\s*"[^"]*"/g, "").replace(/[;\s]+$/, "").trim();
  return { definition, examples };
}

/** index.sense: corpus counts per word and part of speech, to order the parts of speech. */
async function readTagCounts() {
  const counts = new Map<string, number>();
  for (const line of await lines("index.sense")) {
    const [senseKey, , , tagCount] = line.split(" ");
    const [lemma, rest] = senseKey.split("%");
    const pos = SENSE_KEY_POS[rest[0]];
    const key = `${word(lemma)}|${pos}`;
    counts.set(key, (counts.get(key) ?? 0) + parseInt(tagCount ?? "0", 10));
  }
  return counts;
}

function uniqueExcept(items: string[], exclude: Set<string>, max: number) {
  const seen = new Set(exclude);
  const result: string[] = [];
  for (const item of items) {
    if (!item || seen.has(item)) continue;
    seen.add(item);
    result.push(item);
    if (result.length >= max) break;
  }
  return result;
}

async function main() {
  const synsets = await readSynsets();
  const tagCounts = await readTagCounts();
  const target = (p: Pointer) => synsets.get(synsetKey(p.pos, p.offset));
  const pointed = (s: Synset, symbols: string[]) => s.pointers.filter((p) => symbols.includes(p.symbol)).map(target).filter((x): x is Synset => Boolean(x));

  /** The sense of `headword` in synset `s`, as shown in the thesaurus. */
  function sense(headword: string, s: Synset): Sense {
    const pos = POS_LETTER[s.type];
    const { definition, examples } = splitGloss(s.gloss);
    const position = s.words.indexOf(headword) + 1; // pointer source numbers are 1-based word positions
    const self = new Set([headword]);

    const synonyms = [...s.words];
    if (pos === "adjective") for (const t of pointed(s, ["&", "^"])) synonyms.push(...t.words);

    // `position` 0 means any word of the synset (used for a satellite's head).
    const antonymOf = (from: Synset, position0: number) =>
      from.pointers.filter((p) => p.symbol === "!" && (position0 === 0 || p.source === 0 || p.source === position0)).map((p) => {
        const t = target(p);
        return t ? (p.target ? t.words[p.target - 1] : t.words[0]) : "";
      });
    const antonyms = antonymOf(s, position);
    if (s.type === "s") for (const head of pointed(s, ["&"])) antonyms.push(...antonymOf(head, 0));

    const related: string[] = [];
    for (const t of pointed(s, ["@", "@i", "~", "~i", "$", "="])) related.push(...t.words);
    for (const p of s.pointers.filter((p) => ["+", "\\", "<"].includes(p.symbol) && (p.source === 0 || p.source === position))) {
      const t = target(p);
      if (t) related.push(p.target ? t.words[p.target - 1] : t.words[0]);
    }
    if (pos !== "adjective") for (const t of pointed(s, ["^"])) related.push(...t.words);

    const s2 = uniqueExcept(synonyms, self, MAX_SYNONYMS);
    const a2 = uniqueExcept(antonyms, self, 8);
    const r2 = uniqueExcept(related, new Set([headword, ...s2, ...a2]), MAX_RELATED);
    return { p: pos, d: definition, s: s2, ...(a2.length ? { a: a2 } : {}), ...(r2.length ? { r: r2 } : {}), ...(examples.length ? { e: examples } : {}) };
  }

  // index.<pos>: each lemma's synsets in WordNet sense order (most frequent first).
  const entries = new Map<string, Map<Pos, string[]>>();
  for (const [file, pos] of Object.entries(FILE_POS)) {
    for (const line of await lines(`index.${file}`)) {
      const f = line.trim().split(" ");
      const lemma = word(f[0]);
      const pointerCount = parseInt(f[3], 10);
      const offsets = f.slice(4 + pointerCount + 2).filter((x) => /^\d{8}$/.test(x));
      const letter = file === "adj" ? "a" : file === "adv" ? "r" : file[0];
      const byPos = entries.get(lemma) ?? new Map<Pos, string[]>();
      byPos.set(pos, [...(byPos.get(pos) ?? []), ...offsets.map((o) => synsetKey(letter, o))]);
      entries.set(lemma, byPos);
    }
  }

  const shards = new Map<string, Record<string, Sense[]>>();
  let senseTotal = 0;
  for (const [headword, byPos] of entries) {
    const order = [...byPos.keys()].sort((x, y) =>
      (tagCounts.get(`${headword}|${y}`) ?? 0) - (tagCounts.get(`${headword}|${x}`) ?? 0) || POS_TIE.indexOf(x) - POS_TIE.indexOf(y));
    const senses: Sense[] = [];
    for (const pos of order) for (const key of byPos.get(pos)!) {
      const s = synsets.get(key);
      if (s && s.words.includes(headword)) senses.push(sense(headword, s));
    }
    if (!senses.length) continue;
    senseTotal += senses.length;
    const shard = wordNetShard(headword);
    const bucket = shards.get(shard) ?? {};
    bucket[headword] = senses;
    shards.set(shard, bucket);
  }

  await mkdir(out, { recursive: true });
  for (const file of await readdir(out)) if (file.endsWith(".json") && file !== "meta.json") await rm(join(out, file));
  for (const [shard, data] of shards) await writeFile(join(out, `${shard}.json`), JSON.stringify(data));
  const headwords = [...shards.values()].reduce((n, s) => n + Object.keys(s).length, 0);
  await writeFile(join(out, "meta.json"), JSON.stringify({ headwords, senses: senseTotal, synsets: synsets.size, version: "WordNet 3.1" }, null, 2) + "\n");
  console.log(`${shards.size} shards, ${headwords} headwords, ${senseTotal} senses, ${synsets.size} synsets`);
}

void main();
