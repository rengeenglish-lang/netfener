/**
 * AP practice mocks: pure helpers shared by the server and the exam screen. Everything here is
 * Netfener's own practice material and is labelled that way wherever it is shown.
 */

export const AP_PRACTICE_LABEL = "Netfener practice material. This is not an official exam and is not affiliated with or endorsed by the exam owner.";
export const AP_HOME = "/dashboard/ap";
export const AP_CATALOG = "/ap";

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
export const MOCK_STATUS_LABEL_TR = { DRAFT: "Taslak", REVIEW: "Onay bekliyor", PUBLISHED: "Yayında", ARCHIVED: "Arşivlendi" } as const;
export const mockStatusLabel = (locale: "tr" | "en", status: keyof typeof MOCK_STATUS_LABEL) => (locale === "tr" ? MOCK_STATUS_LABEL_TR : MOCK_STATUS_LABEL)[status];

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

/** Choice texts in order. A choice may have no text when it is a picture (e.g. a graph). */
export function parseChoices(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  return raw.map((c) => String(c ?? "").trim()).slice(0, CHOICE_LETTERS.length);
}

/** Image ids per choice, lined up with parseChoices (null where a choice has no picture). */
export function parseChoiceImageIds(raw: unknown, count: number): (string | null)[] {
  const list = Array.isArray(raw) ? raw : [];
  return Array.from({ length: count }, (_, i) => (typeof list[i] === "string" && list[i] ? (list[i] as string) : null));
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
export function parseCsv(text: string, delimiter = ","): string[][] {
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
    else if (c === delimiter) {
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

/** Optional columns for a mock made straight from a CSV: each section's name and time (first non-empty value wins). */
export const CSV_SECTION_COLUMNS = ["sectionTitle", "sectionMinutes"] as const;

/** A starter file teachers can download and fill in. */
export const CSV_TEMPLATE = [
  [...CSV_HEADER, ...CSV_SECTION_COLUMNS].join(","),
  '1,MCQ,"Which number is prime?",4,6,7,9,,C,1,,,,Section I: Multiple choice,45',
  '1,MCQ,"What is 3 × 4?",7,12,14,,,B,1,,,,,',
  '2,FRQ,"Explain your method in full.",,,,,,,6,250,"3 marks for the method, 3 for the answer",,Section II: Free response,60',
].join("\n") + "\n";

const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"];
export const MAX_CSV_SECTIONS = 10;

/**
 * Sections for a mock made from a CSV alone: one per section number used in the file. The name and
 * time come from the optional sectionTitle and sectionMinutes columns; without them the name follows
 * the question types and the time is a starting estimate (1.5 minutes per multiple-choice question,
 * 15 per written one) the teacher can change on the mock's page.
 */
export function sectionsFromCsv(text: string): { sections: ApSection[]; errors: string[] } {
  const rows = parseCsv(text);
  if (!rows.length) return { sections: [], errors: ["The file is empty."] };
  const header = rows[0].map((h) => h.trim().toLowerCase());
  const col = (name: string) => header.indexOf(name.toLowerCase());
  if (col("section") < 0) return { sections: [], errors: ['The header row has no "section" column.'] };
  const get = (r: string[], name: string) => {
    const i = col(name);
    return i >= 0 ? (r[i] ?? "").trim() : "";
  };
  const errors: string[] = [];
  const found = new Map<number, { title: string; minutes: number | null; mcq: number; frq: number }>();
  rows.slice(1).forEach((r, idx) => {
    const n = Number(get(r, "section"));
    if (!Number.isInteger(n) || n < 1 || n > MAX_CSV_SECTIONS) return errors.push(`Line ${idx + 2}: section must be a whole number from 1 to ${MAX_CSV_SECTIONS}.`);
    const s = found.get(n) ?? { title: "", minutes: null, mcq: 0, frq: 0 };
    if (get(r, "type").toUpperCase() === "FRQ") s.frq += 1;
    else s.mcq += 1;
    if (!s.title) s.title = get(r, "sectionTitle").slice(0, 120);
    const m = get(r, "sectionMinutes");
    if (m && s.minutes === null) {
      const minutes = Number(m);
      if (!Number.isInteger(minutes) || minutes < 1 || minutes > 600) errors.push(`Line ${idx + 2}: sectionMinutes must be a whole number from 1 to 600.`);
      else s.minutes = minutes;
    }
    found.set(n, s);
  });
  if (errors.length) return { sections: [], errors };
  if (!found.size) return { sections: [], errors: ["The file has no questions."] };
  const count = Math.max(...found.keys());
  const sections: ApSection[] = [];
  for (let n = 1; n <= count; n++) {
    const s = found.get(n);
    if (!s) {
      errors.push(`Section ${n} has no questions; number the sections 1, 2, 3… without gaps.`);
      continue;
    }
    const kind = s.frq && !s.mcq ? "Free response" : s.mcq && !s.frq ? "Multiple choice" : "Mixed";
    sections.push({
      title: s.title || `Section ${ROMAN[n - 1]}: ${kind}`,
      directions: "",
      minutes: s.minutes ?? Math.min(600, Math.max(5, Math.ceil(s.mcq * 1.5 + s.frq * 15))),
    });
  }
  return errors.length ? { sections: [], errors } : { sections, errors };
}

/** A mock title from an uploaded file's name: "unit-3_practice.csv" → "unit 3 practice". */
export function titleFromFileName(name: string) {
  return name.replace(/\.[^.]*$/, "").replace(/[_-]+/g, " ").replace(/\s+/g, " ").trim().slice(0, 200);
}

/** A yyyy-mm-dd date from a filter form as the start (or end) of that day in Turkey; anything else is ignored. */
export function apDayBound(value: string | undefined, end = false) {
  return value && /^\d{4}-\d{2}-\d{2}$/.test(value) ? new Date(`${value}T${end ? "23:59:59" : "00:00:00"}+03:00`) : undefined;
}

/** Results-page filters from the query string, shared by the page and its CSV download. */
export function apResultsQuery(q: { mock?: string; subject?: string; from?: string; to?: string }) {
  return { mockId: q.mock || undefined, subjectId: q.subject || undefined, from: apDayBound(q.from), to: apDayBound(q.to, true) };
}

/** Count, average, highest and lowest percentage of a set of marked attempts. */
export function resultStats(percents: (number | null)[]) {
  const xs = percents.filter((p): p is number => p !== null);
  if (!xs.length) return { count: 0, average: null, high: null, low: null };
  return { count: xs.length, average: Math.round(xs.reduce((a, b) => a + b, 0) / xs.length), high: Math.max(...xs), low: Math.min(...xs) };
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

// ---------------------------------------------------------------------------------------------
// Device check ("Test your device" before a mock)
// ---------------------------------------------------------------------------------------------

export type DeviceFacts = {
  userAgent: string;
  platform: string;
  mobile: boolean;
  modernBrowser: boolean;
  memoryGb: number | null;
  storageFreeMb: number | null;
  storageWorks: boolean;
  cookies: boolean;
  screen: { width: number; height: number };
  online: boolean;
  latencyMs: number | null;
  clockSkewMs: number | null;
};

export type DeviceCheck = { id: string; label: string; status: "ok" | "warn" | "fail"; detail: string };

/** The operating system, named for the student. */
export function osName(f: Pick<DeviceFacts, "userAgent" | "platform">) {
  const ua = `${f.platform} ${f.userAgent}`;
  if (/CrOS/.test(ua)) return "ChromeOS";
  if (/iPhone/.test(ua)) return "iPhone (iOS)";
  if (/iPad/.test(ua) || (/Macintosh/.test(ua) && /Mobile/.test(ua))) return "iPadOS";
  if (/Android/.test(ua)) return "Android";
  if (/Win/.test(ua)) return "Windows";
  if (/Mac/.test(ua)) return "macOS";
  if (/Linux/.test(ua)) return "Linux";
  return "Unknown";
}

/** Turns what the browser reports into the checklist shown to the student. */
export function deviceChecks(f: DeviceFacts, locale: "tr" | "en" = "en"): DeviceCheck[] {
  const L = (tr: string, en: string) => (locale === "tr" ? tr : en);
  const os = osName(f);
  const phone = f.mobile || os === "iPhone (iOS)" || (os === "Android" && Math.min(f.screen.width, f.screen.height) < 600);
  const shortSide = Math.min(f.screen.width, f.screen.height);
  const longSide = Math.max(f.screen.width, f.screen.height);
  return [
    {
      id: "os",
      label: L("İşletim sistemi", "Operating system"),
      status: os === "Unknown" ? "warn" : phone ? "warn" : "ok",
      detail: phone ? L(`${os}: telefon çalışır ama tam bir deneme için bilgisayar veya tablet önerilir.`, `${os}: phones work, but a computer or tablet is recommended for a full mock.`) : os === "Unknown" ? L("Bunun hangi sistem olduğunu anlayamadık.", "We could not tell which system this is.") : os,
    },
    { id: "browser", label: L("Tarayıcı", "Browser"), status: f.modernBrowser ? "ok" : "fail", detail: f.modernBrowser ? L("Sınav ekranı için yeterince güncel.", "Up to date enough for the exam screen.") : L("Sınav gününden önce tarayıcınızı güncelleyin (Chrome, Edge, Safari veya Firefox).", "Update your browser (Chrome, Edge, Safari or Firefox) before test day.") },
    {
      id: "memory",
      label: L("Bellek", "Memory"),
      status: f.memoryGb === null || f.memoryGb >= 4 ? "ok" : f.memoryGb >= 2 ? "warn" : "fail",
      detail: f.memoryGb === null ? L("Bu tarayıcı bildirmiyor; düzeltilecek bir şey yok.", "Not reported by this browser; nothing to fix.") : L(`Yaklaşık ${f.memoryGb} GB${f.memoryGb < 4 ? ": deneme sırasında diğer uygulamaları ve sekmeleri kapatın." : "."}`, `About ${f.memoryGb} GB${f.memoryGb < 4 ? ": close other apps and tabs during the mock." : "."}`),
    },
    {
      id: "disk",
      label: L("Disk alanı", "Disk space"),
      status: !f.storageWorks ? "fail" : f.storageFreeMb !== null && f.storageFreeMb < 50 ? "warn" : "ok",
      detail: !f.storageWorks ? L("Tarayıcı çevrimdışıyken cevapları kaydedemiyor. Gizli gezintiyi kapatın veya site verilerine izin verin.", "The browser cannot save answers while offline. Turn off private browsing or allow site data.") : f.storageFreeMb !== null && f.storageFreeMb < 50 ? L("Cevapları çevrimdışı kaydetmek için çok az yer kaldı.", "Very little space left for saving answers offline.") : L("Bağlantı koparsa cevaplar bu cihazda saklanabilir.", "Answers can be kept on this device if the connection drops."),
    },
    { id: "cookies", label: L("Oturum çerezleri", "Sign-in cookies"), status: f.cookies ? "ok" : "fail", detail: f.cookies ? L("İzin verilmiş.", "Allowed.") : L("Oturumunuzun açık kalması için netfener.com çerezlerine izin verin.", "Allow cookies for netfener.com so you stay signed in.") },
    {
      id: "screen",
      label: L("Ekran boyutu", "Screen size"),
      status: shortSide >= 600 && longSide >= 1000 ? "ok" : "warn",
      detail: `${f.screen.width} × ${f.screen.height}${shortSide >= 600 && longSide >= 1000 ? "" : L(": daha büyük bir ekran metinleri ve grafikleri okumayı kolaylaştırır.", ": a larger screen makes passages and graphs easier to read.")}`,
    },
    {
      id: "network",
      label: L("İnternet bağlantısı", "Internet connection"),
      status: !f.online || f.latencyMs === null ? "fail" : f.latencyMs > 1500 ? "warn" : "ok",
      detail: !f.online || f.latencyMs === null ? L("Netfener’e ulaşılamadı. Bağlantınızı kontrol edin.", "Could not reach Netfener. Check your connection.") : L(`Netfener’e ${f.latencyMs} ms’de ulaşıldı${f.latencyMs > 1500 ? ": bağlantı yavaş; cevaplar yine de bağlantı yetişince kaydedilir." : "."}`, `Reached Netfener in ${f.latencyMs} ms${f.latencyMs > 1500 ? ": a slow connection; answers still save when it catches up." : "."}`),
    },
    {
      id: "clock",
      label: L("Cihaz saati", "Device clock"),
      status: f.clockSkewMs === null || Math.abs(f.clockSkewMs) < 120_000 ? "ok" : "warn",
      detail: f.clockSkewMs === null || Math.abs(f.clockSkewMs) < 120_000 ? L("Netfener ile uyumlu.", "In step with Netfener.") : L("Saatiniz kaymış; sınav sayacı Netfener’in saatini kullandığı için sorun değil, ama saati otomatiğe alın.", "Your clock is off; the exam timer uses Netfener's time, so this is fine, but set the clock to automatic."),
    },
  ];
}

export function deviceVerdict(checks: DeviceCheck[], locale: "tr" | "en" = "en") {
  const L = (tr: string, en: string) => (locale === "tr" ? tr : en);
  if (checks.some((c) => c.status === "fail")) return { title: L("Bu cihaz gereksinimleri karşılamıyor", "This device does not meet the requirements"), tone: "fail" as const };
  if (checks.some((c) => c.status === "warn")) return { title: L("Bu cihaz kullanılabilir, notlarla", "This device can be used, with notes"), tone: "warn" as const };
  return { title: L("Bu cihaz listelenen gereksinimleri karşılıyor", "This device meets the listed requirements"), tone: "ok" as const };
}

// ---------------------------------------------------------------------------------------------
// Rich text in questions: ```code block```, `code`, **bold**, *italic*, x^{2}, H_{2}O
// ---------------------------------------------------------------------------------------------

export type RichSeg = { text: string; block?: boolean; code?: boolean; bold?: boolean; italic?: boolean; sup?: boolean; sub?: boolean; math?: boolean; display?: boolean; table?: { head: string[] | null; rows: string[][] } };

/** Two or more lines that start and end with "|": a table. A "|---|---|" line under the first row makes it the header. */
const TABLE = /(?:^|\n)((?:[ \t]*\|[^\n]*\|[ \t]*(?:\n|$)){2,})/g;

function parseTable(src: string): { head: string[] | null; rows: string[][] } {
  const lines = src.trim().split("\n").map((l) => l.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((c) => c.trim()));
  const isRule = (cells: string[]) => cells.every((c) => /^:?-{2,}:?$/.test(c));
  if (lines.length > 1 && isRule(lines[1])) return { head: lines[0], rows: lines.slice(2) };
  return { head: null, rows: lines.filter((l) => !isRule(l)) };
}

/**
 * Code first (so a $ inside code stays literal), then LaTeX maths: $$…$$ and \[…\] on their own
 * line, \(…\) and $…$ inline. An inline $…$ must not start or end with a space and must not be
 * followed by a digit, so prices such as "$5 and $10" stay plain text.
 */
const RICH = /```\n?([\s\S]*?)\n?```|`([^`\n]+)`|\$\$([\s\S]+?)\$\$|\\\[([\s\S]+?)\\\]|\\\(([\s\S]+?)\\\)|\$(?=[^\s$])([^$\n]*?[^\s$])\$(?!\d)|\*\*([^*\n]+)\*\*|\*([^*\s][^*\n]*?)\*|\^\{([^}\n]+)\}|_\{([^}\n]+)\}/g;

/** Splits question text into styled pieces; the markers themselves are not shown. */
export function parseRich(raw: string): RichSeg[] {
  // Form fields arrive with Windows line ends (\r\n); count and match on plain \n.
  const src = raw.includes("\r") ? raw.replace(/\r\n?/g, "\n") : raw;
  if (!src.includes("|")) return parseInline(src);
  const out: RichSeg[] = [];
  let at = 0;
  for (const m of src.matchAll(TABLE)) {
    const start = m.index + (m[0].startsWith("\n") ? 1 : 0);
    if (start > at) out.push(...parseInline(src.slice(at, start)));
    const table = parseTable(m[1]);
    // Counted (for highlights) and read aloud as its cells, row by row.
    out.push({ text: [table.head, ...table.rows].filter(Boolean).map((r) => r!.join(", ")).join(". "), table });
    at = m.index + m[0].length;
  }
  if (at < src.length) out.push(...parseInline(src.slice(at)));
  return out;
}

function parseInline(src: string): RichSeg[] {
  const out: RichSeg[] = [];
  let at = 0;
  for (const m of src.matchAll(RICH)) {
    if (m.index > at) out.push({ text: src.slice(at, m.index) });
    if (m[1] !== undefined) out.push({ text: m[1], block: true });
    else if (m[2] !== undefined) out.push({ text: m[2], code: true });
    else if (m[3] !== undefined || m[4] !== undefined) out.push({ text: (m[3] ?? m[4]).trim(), math: true, display: true });
    else if (m[5] !== undefined || m[6] !== undefined) out.push({ text: (m[5] ?? m[6]).trim(), math: true });
    else if (m[7] !== undefined) out.push({ text: m[7], bold: true });
    else if (m[8] !== undefined) out.push({ text: m[8], italic: true });
    else if (m[9] !== undefined) out.push({ text: m[9], sup: true });
    else out.push({ text: m[10], sub: true });
    at = m.index + m[0].length;
  }
  if (at < src.length) out.push({ text: src.slice(at) });
  return out;
}

/** The text as shown (and as counted for highlights); a formula counts as its LaTeX source. */
export const plainText = (src: string) => parseRich(src).map((s) => s.text).join("");

/** A formula said in words, roughly, for read aloud: "\\frac{x-4}{2}" becomes "(x-4) over (2)". */
export function spokenMath(tex: string) {
  let s = tex;
  for (let i = 0; i < 4; i++) {
    s = s
      .replace(/\\[dt]?frac\{([^{}]*)\}\{([^{}]*)\}/g, " ($1) over ($2) ")
      .replace(/\\sqrt\[([^\]]*)\]\{([^{}]*)\}/g, " the $1 root of ($2) ")
      .replace(/\\sqrt\{([^{}]*)\}/g, " the square root of ($1) ")
      .replace(/\\lim_\{([^{}]*)\}/g, " the limit as $1 of ")
      .replace(/\\(?:int)_\{([^{}]*)\}\^\{([^{}]*)\}/g, " the integral from $1 to $2 of ")
      .replace(/\\sum_\{([^{}]*)\}\^\{([^{}]*)\}/g, " the sum from $1 to $2 of ");
  }
  const words: Record<string, string> = { to: "approaches", rightarrow: "approaches", infty: "infinity", int: "the integral of", sum: "the sum of", pi: "pi", theta: "theta", alpha: "alpha", beta: "beta", Delta: "delta", delta: "delta", lambda: "lambda", mu: "mu", sigma: "sigma", omega: "omega", cdot: "times", times: "times", div: "divided by", pm: "plus or minus", le: "is at most", leq: "is at most", ge: "is at least", geq: "is at least", ne: "is not equal to", neq: "is not equal to", approx: "is approximately", ln: "ln", log: "log", sin: "sine", cos: "cosine", tan: "tangent", lim: "the limit of" };
  return s
    .replace(/\^\{?2\}?/g, " squared ")
    .replace(/\^\{?3\}?/g, " cubed ")
    .replace(/\^\{([^{}]*)\}/g, " to the power $1 ")
    .replace(/\^(\w)/g, " to the power $1 ")
    .replace(/_\{([^{}]*)\}/g, " sub $1 ")
    .replace(/\\(left|right)/g, "")
    .replace(/\\([A-Za-z]+)/g, (_, w: string) => ` ${words[w] ?? w} `)
    .replace(/[{}\\]/g, " ")
    .replace(/=/g, " equals ")
    .replace(/\s+/g, " ")
    .trim();
}

/** The text as read aloud: formulas in words, formatting markers dropped. */
export const spokenText = (src: string): string => parseRich(src).map((s) => (s.math ? ` ${spokenMath(s.text)} ` : s.table ? ` ${[s.table.head, ...s.table.rows].filter(Boolean).map((r): string => r!.map((c): string => spokenText(c).trim()).join(", ")).join(". ")}. ` : s.text)).join("").replace(/ {2,}/g, " ");

/** Styled pieces cut at highlight edges: each run carries its style and highlight (or null). */
export function richRuns(segs: RichSeg[], list: Highlight[]) {
  const cuts = new Set<number>();
  list.forEach((h) => (cuts.add(h.start), cuts.add(h.end)));
  const runs: (RichSeg & { highlight: number | null })[] = [];
  let at = 0;
  for (const seg of segs) {
    const end = at + seg.text.length;
    if (seg.math || seg.table) {
      // A formula or table is never cut: it is highlighted whole when a highlight touches it.
      const hi = list.findIndex((h) => h.start < end && h.end > at);
      runs.push({ ...seg, highlight: hi >= 0 ? hi : null });
      at = end;
      continue;
    }
    const points = [at, ...[...cuts].filter((c) => c > at && c < end).sort((a, b) => a - b), end];
    for (let i = 0; i < points.length - 1; i++) {
      const from = points[i];
      const to = points[i + 1];
      if (to <= from) continue;
      const hi = list.findIndex((h) => h.start <= from && h.end >= to);
      runs.push({ ...seg, text: seg.text.slice(from - at, to - at), highlight: hi >= 0 ? hi : null });
    }
    at = end;
  }
  return runs;
}
