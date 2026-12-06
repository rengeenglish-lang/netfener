import type { Line, Paper, Part, Scene, Task } from "./types";

/**
 * Compact builders for the young learners' Listening papers (Pre A1 Starters tests 6+, A1 Movers).
 * Starters: Part 1 draw lines, Part 2 write, Part 3 tick, Part 4 colour.
 * Movers: Part 1 draw lines, Part 2 write, Part 3 write a letter, Part 4 tick, Part 5 colour and write.
 * Scripts stay short because SSML markup counts towards the monthly Azure character allowance.
 */

/** Azure has no boy voice, so boys are a child voice pitched a little lower ("voice|pitch", read by the audio build). */
export const CAST = { W: "en-GB-LibbyNeural", G: "en-GB-MaisieNeural", M: "en-GB-RyanNeural", B: "en-GB-MaisieNeural|-15%" };
const COLOURS = ["red", "blue", "green", "yellow", "orange", "purple", "pink", "brown", "grey", "black"];
const GAP = 3;
const TAGS = "ABCDEFGHIJ";

type Who = "W" | "G" | "M" | "B";
type Spot = [e: string, x: number, y: number, size?: number];
/** A part before it is numbered: what the narrator says after "Part n.", the script and the task. */
type Draft = { intro: string; script: Line[]; task: Task };

const NUM = ["One", "Two", "Three", "Four", "Five"];
/** A two-line exchange: the second line gives the answer and is followed by time to write. */
const ex = (a: Who, b: Who, first: string, second: string): Line[] => [{ who: a, text: first }, { who: b, text: second, pause: GAP }];

/** Draw lines: seven tagged people (A–G), each may carry a prop; `talk` rows are [name, person index, question, answer]. */
export function lines(bg: Scene["bg"], people: [e: string, x: number, y: number, prop?: string][], talk: [string, number, string, string][], extras: Spot[] = [], voices: [Who, Who] = ["G", "W"]): Draft {
  const items: Scene["items"] = [];
  people.forEach(([e, x, y, prop], i) => {
    items.push({ e, x, y, size: 2.6, tag: TAGS[i] });
    if (prop) items.push({ e: prop, x: Math.min(96, x + 6), y: Math.min(94, y + 6), size: 1.4 });
  });
  for (const [e, x, y, size] of extras) items.push({ e, x, y, size: size ?? 2 });
  return {
    intro: "Look at the picture. Listen and match the names to the people.",
    script: talk.flatMap(([, , q, a]) => ex(voices[0], voices[1], q, a)),
    task: {
      kind: "listen-lines",
      instruction: "Listen and draw lines. Tap a name, then tap the person in the picture. There are two extra people.",
      scene: { bg, items },
      items: talk.map(([name, i]) => ({ name, answer: TAGS[i] })),
    },
  };
}

/** Listen and write: `talk` is the conversation; `items` are [picture, question, accepted answers]. */
export function write(talk: [Who, string, number?][], items: [string, string, string[]][], movers = false): Draft {
  return {
    intro: movers ? "Listen and write." : "Listen and write a name or a number.",
    script: talk.map(([who, text, pause]) => ({ who, text, ...(pause ? { pause } : {}) })),
    task: { kind: "short-answer", instruction: movers ? "Listen and write a word or a number." : "Listen and write a name or a number.", items: items.map(([e, question, answers]) => ({ pic: { e }, question, answers })) },
  };
}

/** Listen and tick: rows are [question, first line, second line, three pictures, answer index]. */
export function tick(rows: [string, string, string, [string, string, string], number][], voices: [Who, Who] = ["W", "G"]): Draft {
  return {
    intro: "Listen and choose the right picture.",
    script: rows.flatMap(([q, a, b], i) => [{ who: "N", text: `${NUM[i]}. ${q}`, pause: 0.6 } as Line, ...ex(voices[0], voices[1], a, b)]),
    task: { kind: "listen-tick", instruction: "Listen and choose the right picture.", items: rows.map(([question, , , pics, answer]) => ({ question, pics: pics.map((e) => ({ e })), answer })) },
  };
}

/**
 * Listen and colour (Starters) or colour and write (Movers). `fixed` are untagged furniture; `objects` are tagged A, B, C …;
 * `talk` rows are [object index, colour or { write: accepted words }, line, reply].
 */
export function colour(bg: Scene["bg"], fixed: Spot[], objects: Spot[], talk: [number, string | { write: string[] }, string, string][], voices: [Who, Who] = ["W", "G"]): Draft {
  const items: Scene["items"] = [
    ...fixed.map(([e, x, y, size]) => ({ e, x, y, size: size ?? 3.6 })),
    ...objects.map(([e, x, y, size], i) => ({ e, x, y, size: size ?? 1.6, tag: TAGS[i] })),
  ];
  const colours = talk.flatMap(([i, c]) => (typeof c === "string" ? [{ answer: TAGS[i], colour: c }] : []));
  const writes = talk.flatMap(([i, c]) => (typeof c === "string" ? [] : [{ answer: TAGS[i], words: c.write }]));
  return {
    intro: writes.length ? "Look at the picture. Listen and colour and write." : "Look at the picture. Listen and colour.",
    script: talk.flatMap(([, , a, b]) => ex(voices[0], voices[1], a, b)),
    task: {
      kind: "listen-colour",
      instruction: writes.length ? "Listen and colour and write. Choose the object, then the colour or the word." : "Listen and colour. Choose the object and the colour.",
      colours: COLOURS,
      scene: { bg, items },
      items: colours,
      ...(writes.length ? { writes } : {}),
    },
  };
}

/** Movers Part 3: who/which day goes with which picture. `pics` are lettered A–G; `rows` are [label, emoji, picture index, line, reply]. */
export function match(intro: string, pics: string[], rows: [string, string, number, string, string][], voices: [Who, Who] = ["W", "B"]): Draft {
  return {
    intro,
    script: rows.flatMap(([, , , a, b]) => ex(voices[0], voices[1], a, b)),
    task: { kind: "listen-match", instruction: "Listen and write a letter. Choose the right picture for each one. There are two extra pictures.", pics: pics.map((e) => ({ e })), items: rows.map(([label, e, answer]) => ({ label, e, answer })) },
  };
}

/** Numbers the parts, adds the narrator's "Part n." line and the audio path for test `id` (e.g. "movers-3"). */
export function listening(id: string, drafts: Draft[], minutes = 20): Paper {
  const parts: Part[] = drafts.map((d, i) => ({
    title: `Part ${i + 1}`,
    audio: `/audio/cambridge/${id}/part-${i + 1}.mp3`,
    cast: CAST,
    script: [{ who: "N", text: `Part ${i + 1}. ${d.intro}`, pause: 1.5 }, ...d.script],
    task: d.task,
  }));
  return { id: "listening", name: "Listening", minutes, parts };
}
