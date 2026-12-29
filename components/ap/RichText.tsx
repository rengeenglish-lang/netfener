import katex from "katex";
import "katex/dist/katex.min.css";
import type { RichSeg } from "@/lib/ap";
import { parseRich } from "@/lib/ap";

/** A LaTeX formula typeset with KaTeX; a mistake in the formula shows the source in red instead of failing. */
function Formula({ tex, display }: { tex: string; display?: boolean }) {
  const html = katex.renderToString(tex, { displayMode: Boolean(display), throwOnError: false, strict: "ignore", output: "htmlAndMathml" });
  // data-math-len lets highlights count the formula as one piece of its LaTeX source's length.
  return display ? (
    <span data-math-len={tex.length} className="my-2 block max-w-full overflow-x-auto overflow-y-hidden" dangerouslySetInnerHTML={{ __html: html }} />
  ) : (
    <span data-math-len={tex.length} dangerouslySetInnerHTML={{ __html: html }} />
  );
}

/** One styled piece of question text. */
export function RichSpan({ seg, children }: { seg: RichSeg; children?: React.ReactNode }) {
  if (seg.math) return <Formula tex={seg.text} display={seg.display} />;
  if (seg.table) return <RichTable table={seg.table} length={seg.text.length} />;
  const body = children ?? seg.text;
  // A code block keeps its line breaks and indentation, and scrolls sideways if it is wide.
  if (seg.block) return <code className="my-3 block w-fit max-w-full overflow-x-auto whitespace-pre rounded-lg border border-slate-300 bg-slate-50 px-4 py-3 font-mono text-[0.9em] leading-relaxed text-slate-900">{body}</code>;
  if (seg.code) return <code className="rounded border border-slate-300 bg-slate-100 px-1 py-px font-mono text-[0.9em] text-slate-900">{body}</code>;
  if (seg.sup) return <sup>{body}</sup>;
  if (seg.sub) return <sub>{body}</sub>;
  if (seg.bold) return <strong>{body}</strong>;
  if (seg.italic) return <em>{body}</em>;
  return <>{body}</>;
}

/** A data table (e.g. x and f(x) values); cells may hold formulas. Counted as one piece for highlights. */
function RichTable({ table, length }: { table: NonNullable<RichSeg["table"]>; length: number }) {
  return (
    <span data-math-len={length} className="my-3 block max-w-full overflow-x-auto whitespace-normal">
      <table className="border-collapse text-[0.95em]">
        {table.head ? (
          <thead>
            <tr>{table.head.map((c, i) => <th key={i} scope="col" className="border border-slate-500 bg-[#f1f5f9] px-3 py-1.5 text-center font-bold">{parseRich(c).map((seg, j) => <RichSpan key={j} seg={seg} />)}</th>)}</tr>
          </thead>
        ) : null}
        <tbody>
          {table.rows.map((row, r) => (
            <tr key={r}>{row.map((c, i) => <td key={i} className="border border-slate-500 px-3 py-1.5 text-center">{parseRich(c).map((seg, j) => <RichSpan key={j} seg={seg} />)}</td>)}</tr>
          ))}
        </tbody>
      </table>
    </span>
  );
}

/** Question text with ```code block```, `code`, $LaTeX$, **bold**, *italic*, x^{2} and H_{2}O formatting. */
export function RichText({ text }: { text: string }) {
  return (
    <>
      {parseRich(text).map((seg, i) => (
        <RichSpan key={i} seg={seg} />
      ))}
    </>
  );
}
