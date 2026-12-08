import type { RichSeg } from "@/lib/ap";
import { parseRich } from "@/lib/ap";

/** One styled piece of question text. */
export function RichSpan({ seg, children }: { seg: RichSeg; children?: React.ReactNode }) {
  const body = children ?? seg.text;
  if (seg.code) return <code className="rounded border border-slate-300 bg-slate-100 px-1 py-px font-mono text-[0.9em] text-slate-900">{body}</code>;
  if (seg.sup) return <sup>{body}</sup>;
  if (seg.sub) return <sub>{body}</sub>;
  if (seg.bold) return <strong>{body}</strong>;
  if (seg.italic) return <em>{body}</em>;
  return <>{body}</>;
}

/** Question text with `code`, **bold**, *italic*, x^{2} and H_{2}O formatting. */
export function RichText({ text }: { text: string }) {
  return (
    <>
      {parseRich(text).map((seg, i) => (
        <RichSpan key={i} seg={seg} />
      ))}
    </>
  );
}
