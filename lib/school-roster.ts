/**
 * School list import (owner tool): turns a school's student export (CSV) into AP class accounts.
 * Only the student's name, the class groups and the parents' email addresses are read; every other
 * column (ID numbers, addresses, phones) is ignored and never stored.
 */

/** Login IDs of imported students: never mailed (.invalid), replaced by the student's own email. */
export const STUDENT_LOGIN_DOMAIN = "ogrenci.netfener.invalid";

/** "ali.catalsakal" typed on the sign-in page means "ali.catalsakal@ogrenci.netfener.invalid". */
export function expandLogin(raw: string) {
  const v = raw.trim().toLowerCase();
  return v && !v.includes("@") ? `${v}@${STUDENT_LOGIN_DOMAIN}` : v;
}

const FOLD: Record<string, string> = { ç: "c", ğ: "g", ı: "i", i̇: "i", ö: "o", ş: "s", ü: "u", â: "a", î: "i", û: "u" };
/** ASCII, lower case, letters and digits only ("ÇATALSAKAL" → "catalsakal"). */
export const slug = (s: string) =>
  s.toLocaleLowerCase("tr").normalize("NFC").replace(/[çğıöşüâîû]/g, (c) => FOLD[c] ?? c).normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]/g, "");

/** "ALİ KUZEY  ÇATALSAKAL" → "Ali Kuzey Çatalsakal" (Turkish casing). */
export const titleName = (s: string) =>
  s.trim().split(/\s+/).map((w) => w.charAt(0).toLocaleUpperCase("tr") + w.slice(1).toLocaleLowerCase("tr")).join(" ");

/** First given name + surname: "Ali Kuzey Çatalsakal" → "ali.catalsakal". */
export function loginBase(name: string) {
  const parts = name.trim().split(/\s+/);
  const first = slug(parts[0] ?? "");
  const last = slug(parts.length > 1 ? parts[parts.length - 1] : "");
  return [first, last].filter(Boolean).join(".") || "ogrenci";
}

/** Parses CSV text (quoted fields, commas or semicolons, optional BOM) into rows of cells. */
export function parseCsv(text: string): string[][] {
  const src = text.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n");
  const firstLine = src.split("\n", 1)[0] ?? "";
  const sep = (firstLine.match(/;/g)?.length ?? 0) > (firstLine.match(/,/g)?.length ?? 0) ? ";" : ",";
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < src.length; i++) {
    const ch = src[i];
    if (quoted) {
      if (ch === '"' && src[i + 1] === '"') { cell += '"'; i++; }
      else if (ch === '"') quoted = false;
      else cell += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === sep) { row.push(cell); cell = ""; }
    else if (ch === "\n") { row.push(cell); rows.push(row); row = []; cell = ""; }
    else cell += ch;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows.filter((r) => r.some((c) => c.trim()));
}

export type SchoolStudent = { line: number; name: string; parentEmails: string[] };

const norm = (s: string) => s.toLocaleLowerCase("tr").replace(/\s+/g, " ").trim();
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * The students of one class group ("AP CSP") in a school export. Finds the name column ("Adı Soyadı"
 * or "Name"), the group column ("Grup" / "Group", comma-separated groups) and the parent email
 * columns ("... E-Posta ..." / "... Email ..."). Returns an error message when a column is missing.
 */
export function studentsInGroup(text: string, group: string): { students: SchoolStudent[]; error?: string } {
  const rows = parseCsv(text);
  if (rows.length < 2) return { students: [], error: "The file has no students." };
  const head = rows[0].map(norm);
  const nameCol = head.findIndex((h) => h === "adı soyadı" || h === "ad soyad" || h === "name" || h === "full name");
  const groupCol = head.findIndex((h) => h === "grup" || h === "group" || h === "groups");
  if (nameCol < 0) return { students: [], error: "No “Adı Soyadı” (name) column found." };
  if (groupCol < 0) return { students: [], error: "No “Grup” (group) column found." };
  const emailCols = head.map((h, i) => (/veli/.test(h) && /(e-?posta|email)/.test(h) ? i : -1)).filter((i) => i >= 0);
  const wanted = norm(group);
  const students: SchoolStudent[] = [];
  rows.slice(1).forEach((r, i) => {
    const raw = (r[nameCol] ?? "").trim();
    if (!raw) return;
    const groups = (r[groupCol] ?? "").split(",").map(norm);
    if (!groups.includes(wanted)) return;
    const parentEmails = [...new Set(emailCols.map((c) => (r[c] ?? "").trim().toLowerCase()).filter((e) => EMAIL.test(e)))];
    students.push({ line: i + 2, name: titleName(raw), parentEmails });
  });
  return { students };
}
