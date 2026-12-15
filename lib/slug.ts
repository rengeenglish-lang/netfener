const TR: Record<string, string> = { ç: "c", ğ: "g", ı: "i", İ: "i", ö: "o", ş: "s", ü: "u", â: "a", î: "i", û: "u" };

/**
 * Turns whatever an editor typed into a URL slug: "YDS Grup Kursu – Şubat" → "yds-grup-kursu-subat".
 * Turkish letters become their plain forms, spaces and other characters become single dashes.
 */
export function toSlug(value: string): string {
  return value
    .trim()
    .replace(/[çğıİöşüâîû]/gi, (ch) => TR[ch] ?? TR[ch.toLowerCase()] ?? ch)
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
