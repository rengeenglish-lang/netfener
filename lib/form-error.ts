import { ZodError, type ZodIssue } from "zod";

/** Turkish names for the form fields that appear in validation messages. */
const FIELD_LABELS: Record<string, string> = {
  slug: "Slug (URL)",
  title: "Başlık",
  subtitle: "Alt başlık",
  name: "Ad",
  studentName: "Öğrenci adı",
  quote: "Yorum",
  excerpt: "Özet",
  content: "İçerik",
  shortDescription: "Kısa açıklama",
  description: "Açıklama",
  syllabusSummary: "Müfredat özeti",
  badgeLabel: "Rozet etiketi",
  posterImageUrl: "Afiş görseli adresi",
  digitalFileUrl: "Dijital dosya adresi",
  studentPhotoUrl: "Fotoğraf adresi",
  basePrice: "Liste fiyatı",
  salePrice: "Satış fiyatı",
  planTier: "Plan seviyesi",
  accessMonths: "Erişim süresi (ay)",
  diagnosticTopicSlugs: "Seviye tespit konuları",
  code: "Kod",
};

/** One message per field (the first problem found), so the editor sees a short list. */
function issuesText(issues: ZodIssue[]): string {
  const seen = new Set<string>();
  return issues
    .filter((issue) => {
      const key = issue.path.join(".");
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .map(issueText)
    .join(" ");
}

function label(path: PropertyKey[]): string {
  const key = String(path[path.length - 1] ?? "");
  return FIELD_LABELS[key] ?? key;
}

function issueText(issue: ZodIssue): string {
  const field = label(issue.path);
  const prefix = field ? `${field}: ` : "";
  const i = issue as ZodIssue & { origin?: string; maximum?: number | bigint; minimum?: number | bigint; format?: string };
  switch (issue.code) {
    case "too_big":
      return i.origin === "string" ? `${prefix}en fazla ${i.maximum} karakter olabilir.` : `${prefix}en fazla ${i.maximum} olabilir.`;
    case "too_small":
      return i.origin === "string"
        ? Number(i.minimum) <= 1 ? `${prefix}boş bırakılamaz.` : `${prefix}en az ${i.minimum} karakter olmalı.`
        : `${prefix}en az ${i.minimum} olmalı.`;
    case "invalid_format":
      if (i.format === "url") return `${prefix}geçerli bir adres (https://…) olmalı.`;
      return issue.message && !issue.message.startsWith("Invalid") ? `${prefix}${issue.message}` : `${prefix}biçimi geçersiz.`;
    case "custom":
      return issue.message;
    default:
      return `${prefix}geçersiz değer.`;
  }
}

/**
 * A readable message for a failed form save. Validation errors become one short Turkish line per
 * field ("Müfredat özeti: en fazla 2000 karakter olabilir.") instead of the raw JSON list.
 */
export function errorText(error: unknown, fallback: string): string {
  if (error instanceof ZodError) return issuesText(error.issues);
  if (error instanceof Error) {
    if (error.message.trimStart().startsWith("[")) {
      try {
        const issues = JSON.parse(error.message) as ZodIssue[];
        if (Array.isArray(issues) && issues.every((x) => x && typeof x === "object" && "code" in x)) return issuesText(issues);
      } catch {
        /* not a validation list */
      }
    }
    return error.message;
  }
  return fallback;
}
