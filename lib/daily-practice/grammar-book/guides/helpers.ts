import type { FormGuide } from "../../learning-types";

/** One form: [label, pattern, examples separated by " | "]. */
export type Step = [label: string, pattern: string, examples: string];

/**
 * Builds a form guide. `table` is optional; its first row is the header.
 * Example: fg([["Positive", "I + am", "I am tired."]], ["Use am only with I."], [["Subject", "be"], ["I", "am"]]).
 */
export const fg = (steps: Step[], remember: string[], table?: string[][]): FormGuide => ({
  ...(table ? { table: { head: table[0], rows: table.slice(1) } } : {}),
  steps: steps.map(([label, pattern, examples]) => ({ label, pattern, examples: examples.split(" | ") })),
  remember,
});
