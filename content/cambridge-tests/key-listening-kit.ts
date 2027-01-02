import type { Line, Paper, Part, Pic, Task } from "./types";

/**
 * Compact builders for A2 Key Listening, following the real paper (5 parts, 25 questions, about 30 minutes):
 *   Part 1: five short conversations, choose the right picture (A, B or C).
 *   Part 2: one recording, complete five gaps in notes (a word, number, date or time).
 *   Part 3: one longer conversation, five three-option questions.
 *   Part 4: five short recordings, one three-option question each.
 *   Part 5: one conversation, match five people (or days …) to eight options.
 * Scripts stay short because SSML markup counts towards the monthly Azure character allowance.
 */

/** Adult British voices. N (the narrator) is set by the audio build. */
export const KEY_CAST = { W: "en-GB-LibbyNeural", M: "en-GB-RyanNeural", F: "en-GB-HollieNeural", T: "en-GB-ThomasNeural" };

type Who = "W" | "M" | "F" | "T";
/** One spoken line. */
export type Say = [Who, string];
/** A picture option: emoji and a short label. */
export type Opt = [e: string, label: string];
type Draft = { intro: string; script: Line[]; task: Task };

const NUM = ["One", "Two", "Three", "Four", "Five"];
/** Time to answer after each recording. */
const ANSWER_GAP = 3;

const talk = (lines: Say[], endPause = ANSWER_GAP): Line[] =>
  lines.map(([who, text], i) => ({ who, text, ...(i === lines.length - 1 ? { pause: endPause } : {}) }));
const pics = (opts: Opt[]): Pic[] => opts.map(([e, label]) => ({ e, label }));

/**
 * Picture options are written with the answer anywhere; this puts them in a fixed order that depends on the
 * question, so the right picture is A, B or C about equally often. (The runner already shuffles text options.)
 */
export function placeOptions<T>(opts: T[], answer: number, seed: string): { opts: T[]; answer: number } {
  let h = 2166136261;
  for (const ch of seed) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0;
  const idx = opts.map((_, i) => i);
  for (let i = idx.length - 1; i > 0; i--) {
    h = (Math.imul(h, 1103515245) + 12345) >>> 0;
    const j = h % (i + 1);
    [idx[i], idx[j]] = [idx[j], idx[i]];
  }
  return { opts: idx.map((i) => opts[i]), answer: idx.indexOf(answer) };
}

/** Part 1: rows are [question, conversation, three picture options, answer index]. */
export function k1(rows: [string, Say[], [Opt, Opt, Opt], number][]): Draft {
  return {
    intro: "For each question, choose the correct picture.",
    script: rows.flatMap(([q, lines], i) => [{ who: "N", text: `Question ${NUM[i]}. ${q}`, pause: 0.6 } as Line, ...talk(lines)]),
    task: {
      kind: "listen-tick",
      instruction: "For each question, choose the correct picture.",
      items: rows.map(([question, , opts, answer]) => {
        const placed = placeOptions(opts, answer, question);
        return { question, pics: pics(placed.opts), answer: placed.answer };
      }),
    },
  };
}

/** Part 2: `about` completes "You will hear …"; items are [note label ending in "…", accepted answers]. */
export function k2(about: string, title: string, lines: Say[], items: [string, string[]][]): Draft {
  const instruction = "For each question, write the correct answer in the gap. Write one word or a number or a date or a time.";
  return {
    intro: `${instruction} You will hear ${about}`,
    script: talk(lines, 4),
    // No side text: the questions get the full width, and the notes' title goes in the instruction.
    task: { kind: "short-answer", instruction: `${title}. ${instruction}`, items: items.map(([question, answers]) => ({ question, answers })) },
  };
}

/** Part 3: `about` completes "You will hear …"; items are [question, three options, answer index]. */
export function k3(about: string, lines: Say[], items: [string, [string, string, string], number][]): Draft {
  return {
    intro: `For each question, choose the correct answer. You will hear ${about}`,
    script: talk(lines, 4),
    task: { kind: "mcq", instruction: `For each question, choose the correct answer. You will hear ${about}`, items: items.map(([question, options, answer]) => ({ question, options, answer })) },
  };
}

/** Part 4: rows are [question, recording, three options, answer index]. */
export function k4(rows: [string, Say[], [string, string, string], number][]): Draft {
  return {
    intro: "For each question, choose the correct answer.",
    script: rows.flatMap(([q, lines], i) => [{ who: "N", text: `Question ${NUM[i]}. ${q}`, pause: 0.6 } as Line, ...talk(lines)]),
    task: { kind: "mcq", instruction: "For each question, choose the correct answer.", items: rows.map(([question, , options, answer]) => ({ question, options, answer })) },
  };
}

/**
 * Part 5: `about` completes "You will hear …"; `ask` is the matching question ("What will each person bring?");
 * eight options are lettered A–H; items are [person, option index].
 */
export function k5(about: string, ask: string, opts: Opt[], lines: Say[], items: [string, number][]): Draft {
  return {
    intro: `For each question, choose the correct answer. You will hear ${about} ${ask}`,
    script: talk(lines, 4),
    task: { kind: "listen-match", instruction: `${ask} Choose the correct answer for each one. There are three extra answers.`, pics: pics(opts), items: items.map(([label, answer]) => ({ label, answer })) },
  };
}

/** Numbers the parts, adds the narrator's "Part n." line and the audio path for test `id` (e.g. "key-3"). */
export function keyListening(id: string, drafts: Draft[]): Paper {
  const parts: Part[] = drafts.map((d, i) => ({
    title: `Part ${i + 1}`,
    audio: `/audio/cambridge/${id}/part-${i + 1}.mp3`,
    cast: KEY_CAST,
    script: [{ who: "N", text: `Part ${i + 1}. ${d.intro}`, pause: 1.5 }, ...d.script],
    task: d.task,
  }));
  return { id: "listening", name: "Listening", minutes: 30, parts };
}
