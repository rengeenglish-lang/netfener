import type { CSSProperties } from "react";
import type { CambridgeLevel } from "@/content/cambridge-tests/types";

/**
 * Readable level colours. The bright LEVELS colour is fine for borders and tinted backgrounds, but
 * too faint for text and for white button labels. `fill` is a deeper shade for buttons (white text
 * passes WCAG AA); `light`/`dark` are text colours for the light and dark themes.
 */
export const LEVEL_CONTRAST: Record<CambridgeLevel, { fill: string; light: string; dark: string }> = {
  starters: { fill: "#b45309", light: "#b45309", dark: "#fbbf24" },
  movers: { fill: "#047857", light: "#047857", dark: "#34d399" },
  flyers: { fill: "#1d4ed8", light: "#1d4ed8", dark: "#60a5fa" },
  key: { fill: "#6d28d9", light: "#6d28d9", dark: "#a78bfa" },
  preliminary: { fill: "#b91c1c", light: "#b91c1c", dark: "#f87171" },
};

/** Inline variables for the `lv-ink` class (text) and `lv-fill` class (button background). */
export function levelContrastVars(id: CambridgeLevel): CSSProperties {
  const c = LEVEL_CONTRAST[id];
  return { "--lv-ink-light": c.light, "--lv-ink-dark": c.dark, "--lv-fill": c.fill } as CSSProperties;
}
