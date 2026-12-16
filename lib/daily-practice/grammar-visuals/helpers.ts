import type { Block, BlockRole, Branch, Card, Link, Mark, Visual } from "./types";

/**
 * Picture cards. Each card: [icon, title, note?, chip?]. Icons are emoji, so cards read as small pictures.
 * Example: cards([["🙋", "I", "one person: me", "am"]], "I am…")
 */
export const cards = (items: [string, string, string?, string?][], caption: string, alt?: string): Visual => ({
  type: "cards", caption,
  cards: items.map(([icon, title, note, chip]): Card => ({ icon, title, ...(note ? { note } : {}), ...(chip ? { chip } : {}) })),
  alt: alt ?? `${caption} Pictures: ${items.map(([, title, note, chip]) => [title, chip, note].filter(Boolean).join(" – ")).join("; ")}.`,
});

const ROLES = new Set<BlockRole>(["s", "a", "v", "o", "n", "w", "m"]);
const parseRow = (row: string) => {
  const [label, body] = row.split(" :: ");
  const blocks = body.split(" | ").map((part): Block => {
    const role = part.slice(0, 1) as BlockRole;
    if (part[1] !== ":" || !ROLES.has(role)) throw new Error(`Bad sentence block "${part}" in "${row}"`);
    return { role, text: part.slice(2) };
  });
  return { label, blocks };
};

/**
 * Colour-coded sentence blocks. Row: "Label :: s:She | a:is | o:a teacher".
 * Roles: s subject, a helper verb, v main verb, o other, n not / negative, w question word, m moved word.
 */
export const builder = (rows: string[], caption: string, alt?: string): Visual => {
  const parsed = rows.map(parseRow);
  return {
    type: "builder", caption, rows: parsed,
    alt: alt ?? `${caption} Sentence blocks: ${parsed.map(row => `${row.label}: ${row.blocks.map(block => block.text).join(" ")}`).join("; ")}.`,
  };
};

/** If → result diagrams. Each: [tone, condition, result, label?]. */
export const branches = (items: [Branch["tone"], string, string, string?][], caption: string, alt?: string): Visual => ({
  type: "branches", caption,
  branches: items.map(([tone, condition, result, label]) => ({ tone, condition, result, ...(label ? { label } : {}) })),
  alt: alt ?? `${caption} ${items.map(([tone, condition, result]) => `${tone === "unreal" ? "Imagined" : "Real"}: ${condition} → ${result}`).join("; ")}.`,
});

/** Two ideas joined by a linking word. Each: [left, joiner, right, kind]. */
export const links = (items: [string, string, string, Link["kind"]][], caption: string, alt?: string): Visual => ({
  type: "links", caption,
  links: items.map(([left, joiner, right, kind]) => ({ left, joiner, right, kind })),
  alt: alt ?? `${caption} ${items.map(([left, joiner, right]) => `${left} — ${joiner} — ${right}`).join("; ")}.`,
});

export const timeline = (now: number, marks: Mark[], caption: string, alt: string): Visual => ({ type: "timeline", now, marks, caption, alt });
export const scale = (stops: [number, string, string][], caption: string, alt?: string): Visual => ({
  type: "scale", caption, stops: stops.map(([at, label, note]) => ({ at, label, note })),
  alt: alt ?? `${caption} A scale: ${stops.map(([, label, note]) => `${label} (${note})`).join(", ")}.`,
});
export const bars = (items: [string, number, boolean?][], caption: string, alt?: string): Visual => ({
  type: "bars", caption, bars: items.map(([label, value, highlight]) => ({ label, value, ...(highlight ? { highlight } : {}) })),
  alt: alt ?? `${caption} Bars: ${items.map(([label, value]) => `${label} ${value}`).join(", ")}.`,
});
export const signs = (items: ["must" | "mustnt" | "optional" | "advice", string, string][], caption: string, alt?: string): Visual => ({
  type: "signs", caption, signs: items.map(([kind, label, note]) => ({ kind, label, note })),
  alt: alt ?? `${caption} Signs: ${items.map(([, label, note]) => `${label} means ${note}`).join("; ")}.`,
});
