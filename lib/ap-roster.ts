/**
 * Teacher-created student accounts (AP "Add students"): reading the list a teacher pastes or
 * uploads. Pure, so it is unit-tested; creating the accounts lives in ap-roster.service.ts.
 */
import { parseCsv } from "@/lib/ap";

export const ROSTER_MAX_ROWS = 200;
export const PASSWORD_MIN = 8;
export const PASSWORD_MAX = 128;

export type RosterRow = { line: number; name: string; email: string; password: string };

/** A practical check of the address's shape; whether the domain takes mail is checked on the server. */
export const EMAIL_RE = /^[^\s@"(),:;<>[\]\\]+@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)*\.[a-z]{2,}$/i;

export const ROSTER_TEMPLATE = "name,email,password\nAyşe Yılmaz,ayse.yilmaz@example.com,Spring-2027\nMehmet Kaya,mehmet.kaya@example.com,\n";

/**
 * One student per line: name, email and (optionally) a password. A header row is optional; commas,
 * semicolons (Excel in Turkish) and tabs (pasted from a spreadsheet) all work. A row without a
 * password uses `defaultPassword`. Every problem is returned with its line number.
 */
export function parseRoster(text: string, defaultPassword = ""): { rows: RosterRow[]; errors: string[] } {
  const first = text.replace(/^\uFEFF/, "").split(/\r?\n/).find((l) => l.trim()) ?? "";
  const delimiter = first.includes("\t") ? "\t" : first.includes(";") && !first.includes(",") ? ";" : ",";
  const all = parseCsv(text, delimiter);
  if (!all.length) return { rows: [], errors: ["The list is empty."] };
  const head = all[0].map((h) => h.trim().toLowerCase());
  const hasHeader = head.some((h) => ["email", "e-mail", "e-posta", "eposta"].includes(h));
  const col = (names: string[], fallback: number) => {
    if (!hasHeader) return fallback;
    const i = head.findIndex((h) => names.includes(h));
    return i;
  };
  const nameCol = col(["name", "full name", "student", "ad", "ad soyad", "isim"], 0);
  const emailCol = col(["email", "e-mail", "e-posta", "eposta"], 1);
  const passCol = col(["password", "şifre", "sifre", "parola"], 2);
  const errors: string[] = [];
  if (hasHeader && nameCol < 0) errors.push('The header row has no "name" column.');
  if (errors.length) return { rows: [], errors };
  const body = hasHeader ? all.slice(1) : all;
  const rows: RosterRow[] = [];
  const seen = new Map<string, number>();
  body.forEach((r, idx) => {
    const line = idx + (hasHeader ? 2 : 1);
    const name = (r[nameCol] ?? "").trim().replace(/\s+/g, " ");
    const email = (r[emailCol] ?? "").trim().toLowerCase();
    const password = (passCol >= 0 ? (r[passCol] ?? "").trim() : "") || defaultPassword;
    if (!name) return errors.push(`Line ${line}: the name is empty.`);
    if (name.length > 120) return errors.push(`Line ${line}: the name is too long.`);
    if (!EMAIL_RE.test(email) || email.length > 254) return errors.push(`Line ${line}: "${email || "(empty)"}" is not a valid email address.`);
    if (seen.has(email)) return errors.push(`Line ${line}: ${email} is already on line ${seen.get(email)}.`);
    seen.set(email, line);
    if (!password) return errors.push(`Line ${line}: no password; add one in the file or fill in "Password for rows without one".`);
    if (password.length < PASSWORD_MIN || password.length > PASSWORD_MAX) return errors.push(`Line ${line}: the password must be ${PASSWORD_MIN}–${PASSWORD_MAX} characters.`);
    rows.push({ line, name, email, password });
  });
  if (!errors.length && !rows.length) errors.push("The list has no students.");
  if (rows.length > ROSTER_MAX_ROWS) errors.push(`Add at most ${ROSTER_MAX_ROWS} students at a time (this list has ${rows.length}).`);
  return { rows: errors.length ? [] : rows, errors };
}

/** A student a teacher created can use AP and the dashboard only after opening the verification link. */
export function needsEmailVerification(user: { role: string; mustVerifyEmail?: boolean | null; emailVerifiedAt?: Date | null }) {
  return user.role === "STUDENT" && Boolean(user.mustVerifyEmail) && !user.emailVerifiedAt;
}
