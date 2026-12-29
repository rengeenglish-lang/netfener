"use client";

import { useEffect, useRef, useState } from "react";
import { Highlighter, StickyNote, Trash2 } from "lucide-react";
import { addHighlight, parseRich, richRuns, type Highlight } from "@/lib/ap";
import { RichSpan } from "@/components/ap/RichText";
import { t } from "@/lib/i18n";
import { useLocale } from "@/components/i18n/LocaleProvider";

/**
 * Where a point in the DOM falls in the shown text. A formula counts as one piece as long as its
 * LaTeX source (its rendered glyphs and hidden MathML are not counted), so a selection that starts
 * or ends inside a formula takes in the whole formula.
 */
function textOffset(root: HTMLElement, node: Node, offset: number, isEnd: boolean) {
  const mathOf = (n: Node | null) => (n instanceof Element ? n : n?.parentElement)?.closest<HTMLElement>("[data-math-len]") ?? null;
  const target = mathOf(node);
  // An element-level point (offset counts child nodes): measure up to that child instead.
  let stopNode: Node | null = node;
  let stopOffset = offset;
  if (node.nodeType !== Node.TEXT_NODE) {
    stopNode = node.childNodes[offset] ?? null;
    stopOffset = 0;
  }
  let count = 0;
  const seen = new Set<HTMLElement>();
  const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let t = walk.nextNode(); t; t = walk.nextNode()) {
    const math = mathOf(t);
    if (target && math === target) return count + (isEnd ? Number(target.dataset.mathLen) : 0);
    if (stopNode && (t === stopNode || (stopNode.nodeType !== Node.TEXT_NODE && stopNode.contains(t)))) {
      return count + (t === node ? stopOffset : 0);
    }
    if (math) {
      if (!seen.has(math)) count += Number(math.dataset.mathLen);
      seen.add(math);
    } else count += t.textContent?.length ?? 0;
  }
  return count;
}

/**
 * Highlights & Notes: select text to highlight it; select a highlight to add a note or remove it.
 * Works with the keyboard too (Shift + arrows to select, then the Highlight button appears).
 */
export function Highlightable({
  text,
  highlights,
  onChange,
  className = "",
  label,
}: {
  text: string;
  highlights: Highlight[];
  onChange: (next: Highlight[]) => void;
  className?: string;
  label: string;
}) {
  const locale = useLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const box = useRef<HTMLDivElement>(null);
  const [pending, setPending] = useState<{ start: number; end: number } | null>(null);
  const [open, setOpen] = useState<number | null>(null);

  // Track a selection inside this text: offsets counted over the plain text.
  useEffect(() => {
    const read = () => {
      const sel = window.getSelection();
      const el = box.current;
      if (!sel || !el || sel.rangeCount === 0 || sel.isCollapsed) return setPending(null);
      const range = sel.getRangeAt(0);
      if (!el.contains(range.startContainer) || !el.contains(range.endContainer)) return setPending(null);
      const start = textOffset(el, range.startContainer, range.startOffset, false);
      const end = textOffset(el, range.endContainer, range.endOffset, true);
      setPending(end > start ? { start, end } : null);
    };
    document.addEventListener("selectionchange", read);
    return () => document.removeEventListener("selectionchange", read);
  }, []);

  /** Adds the selection (merging with any highlight it touches); returns where it ended up. */
  const add = () => {
    if (!pending) return -1;
    const next = addHighlight(highlights, pending);
    onChange(next);
    window.getSelection()?.removeAllRanges();
    setPending(null);
    return next.findIndex((h) => h.start <= pending.start && h.end >= pending.end);
  };

  // Offsets count the text as shown (formatting markers are not part of it).
  const segs = parseRich(text);
  const shown = segs.map((s) => s.text).join("");
  const runs = richRuns(segs, highlights);
  return (
    <div className="relative">
      <div ref={box} aria-label={label} className={`whitespace-pre-line leading-relaxed ${className}`}>
        {runs.map((r, i) =>
          r.highlight === null ? (
            <RichSpan key={i} seg={r} />
          ) : (
            <mark
              key={i}
              tabIndex={0}
              role="button"
              aria-label={L(`Vurgulanmış metin${highlights[r.highlight].note ? ", notlu" : ""}. Düzenlemek için Enter’a basın.`, `Highlighted text${highlights[r.highlight].note ? ", with a note" : ""}. Press Enter to edit.`)}
              title={highlights[r.highlight].note || undefined}
              onClick={() => setOpen(r.highlight)}
              onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), setOpen(r.highlight))}
              className={`cursor-pointer rounded-sm bg-yellow-200 text-inherit ${highlights[r.highlight].note ? "underline decoration-amber-600 decoration-dotted underline-offset-4" : ""}`}
            >
              <RichSpan seg={r} />
            </mark>
          ),
        )}
      </div>
      {pending ? (
        <div role="toolbar" aria-label={L("Not al", "Annotate")} className="mt-2 flex gap-2">
          <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => add()} className="flex items-center gap-1 rounded-lg border bg-yellow-100 px-2.5 py-1 text-xs font-bold text-black focus-ring">
            <Highlighter size={14} aria-hidden="true" /> {L("Vurgula", "Highlight")}
          </button>
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => {
              const at = add();
              if (at >= 0) setOpen(at);
            }}
            className="flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-bold focus-ring"
          >
            <StickyNote size={14} aria-hidden="true" /> {L("Vurgula ve not ekle", "Highlight and add a note")}
          </button>
        </div>
      ) : null}
      {open !== null && highlights[open] ? (
        <NoteEditor
          key={open}
          quote={shown.slice(highlights[open].start, highlights[open].end)}
          note={highlights[open].note ?? ""}
          onSave={(note) => {
            onChange(highlights.map((h, i) => (i === open ? { start: h.start, end: h.end, ...(note.trim() ? { note: note.trim() } : {}) } : h)));
            setOpen(null);
          }}
          onDelete={() => {
            onChange(highlights.filter((_, i) => i !== open));
            setOpen(null);
          }}
          onClose={() => setOpen(null)}
        />
      ) : null}
    </div>
  );
}

function NoteEditor({ quote, note, onSave, onDelete, onClose }: { quote: string; note: string; onSave: (note: string) => void; onDelete: () => void; onClose: () => void }) {
  const locale = useLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const [value, setValue] = useState(note);
  return (
    <div role="dialog" aria-label={L("Not", "Note")} className="mt-2 rounded-xl border bg-white p-3 text-sm text-slate-900 shadow-lg">
      <p className="line-clamp-2 border-l-4 border-yellow-300 pl-2 text-xs italic">{quote}</p>
      <label className="mt-2 block text-xs font-bold">
        {L("Not", "Note")}
        <textarea autoFocus rows={3} value={value} onChange={(e) => setValue(e.target.value)} onKeyDown={(e) => e.key === "Escape" && onClose()} className="mt-1 w-full rounded-lg border px-2 py-1.5 font-normal" />
      </label>
      <div className="mt-2 flex justify-between gap-2">
        <button type="button" onClick={onDelete} className="flex items-center gap-1 text-xs font-bold text-red-700"><Trash2 size={14} aria-hidden="true" /> {L("Vurguyu kaldır", "Remove highlight")}</button>
        <div className="flex gap-2">
          <button type="button" onClick={onClose} className="rounded-lg border px-3 py-1 text-xs font-bold">{L("Vazgeç", "Cancel")}</button>
          <button type="button" onClick={() => onSave(value)} className="rounded-lg bg-[color:var(--brand)] px-3 py-1 text-xs font-bold text-white">{L("Kaydet", "Save")}</button>
        </div>
      </div>
    </div>
  );
}
