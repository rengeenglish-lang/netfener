/**
 * AP practice mocks: pure helpers shared by the server and the exam screen. Everything here is
 * Netfener's own practice material and is labelled that way wherever it is shown.
 */

export const AP_PRACTICE_LABEL = "Netfener practice material. This is not an official exam and is not affiliated with or endorsed by the exam owner.";
export const AP_HOME = "/dashboard/ap";
export const AP_CATALOG = "/ap";

/** Set by proxy.ts on AP pages so the shared header and footer switch to English. */
export const AP_PAGE_HEADER = "x-netfener-ap";

/** The AP track's pages: the catalog, the exam screen, materials, the student and teacher AP areas. */
export function isApPath(path: string) {
  return [AP_CATALOG, AP_HOME, "/admin/ap"].some((p) => path === p || path.startsWith(`${p}/`));
}

/** After the time runs out the server still accepts answers this long (a slow network, a last click). */
export const AP_GRACE_MS = 30_000;
/** The exam screen warns at these many minutes left in a section. */
export const AP_WARNINGS_MIN = [5, 1] as const;
/** How often the exam screen saves, besides on every change. */
export const AP_AUTOSAVE_MS = 5_000;

export const MOCK_STATUS_LABEL = { DRAFT: "Draft", REVIEW: "Awaiting approval", PUBLISHED: "Published", ARCHIVED: "Archived" } as const;

export const CHOICE_LETTERS = ["A", "B", "C", "D", "E", "F"] as const;

export type ApSection = { title: string; directions: string; minutes: number };

/** Reads a mock's sections from the database (or a form), dropping anything malformed. */
export function parseSections(raw: unknown): ApSection[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((s) => {
      const o = (s ?? {}) as Record<string, unknown>;
      const minutes = Math.round(Number(o.minutes));
      return {
        title: String(o.title ?? "").trim().slice(0, 120),
        directions: String(o.directions ?? "").trim().slice(0, 4000),
        minutes: Number.isFinite(minutes) ? Math.min(Math.max(minutes, 1), 600) : 0,
      };
    })
    .filter((s) => s.title && s.minutes > 0);
}

export const totalMinutes = (sections: ApSection[]) => sections.reduce((sum, s) => sum + s.minutes, 0);

export function parseChoices(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  return raw.map((c) => String(c ?? "").trim()).filter(Boolean).slice(0, CHOICE_LETTERS.length);
}

export function choiceLetters(count: number) {
  return CHOICE_LETTERS.slice(0, Math.max(0, Math.min(count, CHOICE_LETTERS.length)));
}

export function wordCount(text: string) {
  const words = text.trim().match(/\S+/g);
  return words ? words.length : 0;
}

/** Cuts a written answer to the word limit, keeping the writer's spacing up to that point. */
export function clipToWords(text: string, limit: number | null | undefined) {
  if (!limit || limit <= 0) return text;
  let count = 0;
  const re = /\S+/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    count += 1;
    if (count === limit) return text.slice(0, m.index + m[0].length);
  }
  return text;
}

/** MCQ score: full marks for the correct letter, nothing otherwise. */
export function scoreChoice(response: string | null | undefined, answerKey: string | null | undefined, marks: number) {
  if (!response || !answerKey) return 0;
  return response.trim().toUpperCase() === answerKey.trim().toUpperCase() ? marks : 0;
}

export type CsvQuestion = {
  section: number;
  type: "MCQ" | "FRQ";
  prompt: string;
  choices: string[];
  answerKey: string | null;
  marks: number;
  wordLimit: number | null;
  rubric: string | null;
  stimulus: string | null;
};

export const CSV_HEADER = ["section", "type", "prompt", "choiceA", "choiceB", "choiceC", "choiceD", "choiceE", "answer", "marks", "wordLimit", "rubric", "stimulus"] as const;

/** RFC 4180-style CSV: quoted fields, doubled quotes, commas and newlines inside quotes. */
export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let quoted = false;
  const src = text.replace(/^﻿/, "");
  for (let i = 0; i < src.length; i++) {
    const c = src[i];
    if (quoted) {
      if (c === '"') {
        if (src[i + 1] === '"') {
          field += '"';
          i++;
        } else quoted = false;
      } else field += c;
    } else if (c === '"') quoted = true;
    else if (c === ",") {
      row.push(field);
      field = "";
    } else if (c === "\n" || c === "\r") {
      if (c === "\r" && src[i + 1] === "\n") i++;
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else field += c;
  }
  if (field || row.length) {
    row.push(field);
    rows.push(row);
  }
  return rows.filter((r) => r.some((f) => f.trim()));
}

/**
 * Questions from a teacher's CSV (header row first, see CSV_HEADER). Sections are numbered from 1
 * in the file. Returns every problem with its line so the teacher can fix the file in one go.
 */
export function questionsFromCsv(text: string, sectionCount: number): { questions: CsvQuestion[]; errors: string[] } {
  const rows = parseCsv(text);
  const errors: string[] = [];
  if (!rows.length) return { questions: [], errors: ["The file is empty."] };
  const header = rows[0].map((h) => h.trim().toLowerCase());
  const col = (name: string) => header.indexOf(name.toLowerCase());
  for (const required of ["section", "type", "prompt"]) if (col(required) < 0) errors.push(`The header row has no "${required}" column.`);
  if (errors.length) return { questions: [], errors };
  const get = (r: string[], name: string) => {
    const i = col(name);
    return i >= 0 ? (r[i] ?? "").trim() : "";
  };
  const questions: CsvQuestion[] = [];
  rows.slice(1).forEach((r, idx) => {
    const line = idx + 2;
    const section = Number(get(r, "section"));
    const type = get(r, "type").toUpperCase();
    const prompt = get(r, "prompt");
    const marks = get(r, "marks") ? Number(get(r, "marks")) : 1;
    const wordLimitRaw = get(r, "wordLimit");
    const wordLimit = wordLimitRaw ? Number(wordLimitRaw) : null;
    if (!Number.isInteger(section) || section < 1 || section > sectionCount) return errors.push(`Line ${line}: section must be between 1 and ${sectionCount}.`);
    if (type !== "MCQ" && type !== "FRQ") return errors.push(`Line ${line}: type must be MCQ or FRQ.`);
    if (!prompt) return errors.push(`Line ${line}: the question text is empty.`);
    if (!Number.isInteger(marks) || marks < 1 || marks > 100) return errors.push(`Line ${line}: marks must be a whole number from 1 to 100.`);
    if (wordLimit !== null && (!Number.isInteger(wordLimit) || wordLimit < 1)) return errors.push(`Line ${line}: the word limit must be a positive whole number.`);
    const choices = ["choiceA", "choiceB", "choiceC", "choiceD", "choiceE"].map((c) => get(r, c)).filter(Boolean);
    const answer = get(r, "answer").toUpperCase() || null;
    if (type === "MCQ") {
      if (choices.length < 2) return errors.push(`Line ${line}: a multiple-choice question needs at least two choices.`);
      if (answer && !choiceLetters(choices.length).includes(answer as (typeof CHOICE_LETTERS)[number])) return errors.push(`Line ${line}: the answer must be one of ${choiceLetters(choices.length).join(", ")}.`);
    }
    questions.push({
      section: section - 1,
      type,
      prompt: prompt.slice(0, 8000),
      choices: type === "MCQ" ? choices : [],
      answerKey: type === "MCQ" ? answer : null,
      marks,
      wordLimit: type === "FRQ" ? wordLimit : null,
      rubric: get(r, "rubric") || null,
      stimulus: get(r, "stimulus").slice(0, 20_000) || null,
    });
  });
  return { questions, errors };
}

export function formatClock(ms: number) {
  const total = Math.max(0, Math.ceil(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const mm = String(m).padStart(h ? 2 : 1, "0");
  return `${h ? `${h}:` : ""}${mm}:${String(s).padStart(2, "0")}`;
}

/**
 * The exam calculator: + − × ÷ ^, brackets, sqrt, sin, cos, tan (radians), log (base 10), ln,
 * abs, pi and e. A small parser, never eval. Returns null for anything it cannot read.
 */
export function calculate(expression: string, vars: Record<string, number> = {}): number | null {
  const src = expression.replace(/×/g, "*").replace(/÷/g, "/").replace(/−/g, "-").replace(/\s+/g, "").toLowerCase();
  if (!src || src.length > 200) return null;
  let pos = 0;
  const FUNCS: Record<string, (x: number) => number> = { sqrt: Math.sqrt, sin: Math.sin, cos: Math.cos, tan: Math.tan, log: Math.log10, ln: Math.log, abs: Math.abs };
  const peek = () => src[pos];
  function expr(): number {
    let v = term();
    while (peek() === "+" || peek() === "-") v = src[pos++] === "+" ? v + term() : v - term();
    return v;
  }
  // Implicit multiplication: 2x, 3(x+1), 2pi, x sin(x).
  const implicit = () => pos < src.length && /[a-z(.0-9]/.test(src[pos]) && /[0-9a-z)]/.test(src[pos - 1] ?? "");
  function term(): number {
    let v = unary();
    for (;;) {
      if (peek() === "*" || peek() === "/") v = src[pos++] === "*" ? v * unary() : v / unary();
      else if (implicit()) v *= power();
      else return v;
    }
  }
  // A leading minus applies after the power: -2^2 = -4, as on a scientific calculator.
  function unary(): number {
    if (peek() === "-") {
      pos++;
      return -unary();
    }
    if (peek() === "+") {
      pos++;
      return unary();
    }
    return power();
  }
  function power(): number {
    const base = atom();
    if (peek() === "^") {
      pos++;
      return Math.pow(base, unary());
    }
    return base;
  }
  function atom(): number {
    if (peek() === "(") {
      pos++;
      const v = expr();
      if (src[pos++] !== ")") throw new Error("bracket");
      return v;
    }
    const num = /^(\d+\.?\d*|\.\d+)(e[+-]?\d+)?/.exec(src.slice(pos));
    if (num) {
      pos += num[0].length;
      return Number(num[0]);
    }
    const word = /^[a-z]+/.exec(src.slice(pos));
    if (word) {
      pos += word[0].length;
      // Function names first, then variables and constants (letters next to each other multiply: "xx" = x·x).
      const name = word[0];
      const fnName = Object.keys(FUNCS).find((f) => name.startsWith(f) && name.length === f.length);
      if (fnName) {
        if (peek() !== "(") throw new Error("name");
        return FUNCS[fnName](atom());
      }
      if (name === "pi") return Math.PI;
      pos -= name.length - 1;
      const letter = name[0];
      if (letter in vars) return vars[letter];
      if (letter === "e") return Math.E;
      throw new Error("name");
    }
    throw new Error("token");
  }
  try {
    const value = expr();
    if (pos !== src.length || !Number.isFinite(value)) return null;
    return Math.round(value * 1e10) / 1e10;
  } catch {
    return null;
  }
}

export type Highlight = { start: number; end: number; note?: string };

/** Adds a highlight; overlapping or touching ones merge (their notes are joined). */
export function addHighlight(list: Highlight[], next: Highlight): Highlight[] {
  if (next.end <= next.start) return list;
  let merged = { ...next };
  const rest: Highlight[] = [];
  for (const h of list) {
    if (h.end < merged.start || h.start > merged.end) rest.push(h);
    else {
      const notes = [h.note, merged.note].filter(Boolean);
      merged = { start: Math.min(h.start, merged.start), end: Math.max(h.end, merged.end), ...(notes.length ? { note: notes.join("\n") } : {}) };
    }
  }
  return [...rest, merged].sort((a, b) => a.start - b.start);
}

/** Splits text into plain and highlighted runs, in order. */
export function highlightRuns(text: string, list: Highlight[]) {
  const runs: { text: string; highlight: number | null }[] = [];
  let at = 0;
  list.forEach((h, i) => {
    const start = Math.max(at, Math.min(h.start, text.length));
    const end = Math.min(h.end, text.length);
    if (start > at) runs.push({ text: text.slice(at, start), highlight: null });
    if (end > start) runs.push({ text: text.slice(start, end), highlight: i });
    at = Math.max(at, end);
  });
  if (at < text.length) runs.push({ text: text.slice(at), highlight: null });
  return runs;
}
