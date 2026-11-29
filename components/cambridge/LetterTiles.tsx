"use client";

import { useId, useRef, useState, type PointerEvent } from "react";
import { availableLetters, placeLetter, shuffledLetters } from "@/lib/cambridge/letters";

type Source = { bank: number } | { slot: number };
export function LetterTiles({ word, seed, value, onChange, label }: {
  word: string; seed: string; value: string; onChange: (value: string) => void; label: string;
}) {
  const id = useId();
  const board = useRef<HTMLDivElement>(null);
  const gesture = useRef<{ source: Source; x: number; y: number; moved: boolean } | null>(null);
  const suppress = useRef(false);
  const [dragging, setDragging] = useState(false);
  const [preview, setPreview] = useState<{ letter: string; x: number; y: number } | null>(null);
  const letters = shuffledLetters(word, seed);
  const available = availableLetters(letters, value);
  const slots = Array.from({ length: letters.length }, (_, i) => value[i] ?? " ");
  const tile = "h-11 w-11 rounded-xl border-2 font-black text-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 touch-none";
  function begin(e: PointerEvent<HTMLButtonElement>, source: Source) {
    if (e.button !== 0) return;
    suppress.current = false;
    gesture.current = { source, x: e.clientX, y: e.clientY, moved: false };
    e.currentTarget.setPointerCapture(e.pointerId);
  }
  function move(e: PointerEvent<HTMLButtonElement>) {
    if (gesture.current && Math.hypot(e.clientX - gesture.current.x, e.clientY - gesture.current.y) > 5) {
      gesture.current.moved = true; setDragging(true);
      const source = gesture.current.source;
      setPreview({ letter: "bank" in source ? letters[source.bank] : slots[source.slot], x: e.clientX, y: e.clientY });
    }
  }
  function end(e: PointerEvent<HTMLButtonElement>) {
    const g = gesture.current;
    if (g?.moved) {
      suppress.current = true;
      const target = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>("[data-letter-slot]");
      if (target && board.current?.contains(target)) onChange(placeLetter(letters, value, g.source, Number(target.dataset.letterSlot)));
    }
    gesture.current = null; setDragging(false); setPreview(null);
  }
  function cancel() { gesture.current = null; setDragging(false); setPreview(null); }
  function tap(action: () => void) { if (suppress.current) { suppress.current = false; return; } action(); }
  return <div ref={board} role="group" aria-label={label} aria-describedby={id} className="max-w-full space-y-3" onKeyDown={e => { if (e.key === "Escape") cancel(); }}>
    {preview && <span aria-hidden="true" className="pointer-events-none fixed z-50 flex h-11 w-11 items-center justify-center rounded-xl border-2 border-blue-600 bg-white text-xl font-black shadow-lg" style={{ left: preview.x - 22, top: preview.y - 22 }}>{preview.letter}</span>}
    <p id={id} className="text-sm text-slate-600">Drag letters into the boxes, or tap letters to add them. Tap a box to return its letter.</p>
    <div className="flex flex-wrap gap-2" aria-label="Letter bank">
      {letters.map((letter, i) => <button type="button" key={i} disabled={!available[i]} aria-label={`Letter ${letter}, tile ${i + 1}`} className={`${tile} border-slate-300 bg-white disabled:opacity-25`} onPointerDown={e => begin(e, { bank: i })} onPointerMove={move} onPointerUp={end} onPointerCancel={cancel} onClick={() => tap(() => {
        const target = slots.indexOf(" ");
        if (target >= 0) onChange(placeLetter(letters, value, { bank: i }, target));
      })}>{letter}</button>)}
    </div>
    <div className={`flex flex-wrap gap-2 rounded-xl p-2 ${dragging ? "bg-blue-100" : "bg-slate-100"}`} aria-label="Word boxes">
      {slots.map((letter, i) => <button type="button" key={i} data-letter-slot={i} aria-label={`Box ${i + 1}: ${letter === " " ? "empty" : letter}`} className={`${tile} border-dashed border-slate-400 bg-white`} onPointerDown={e => begin(e, { slot: i })} onPointerMove={move} onPointerUp={end} onPointerCancel={cancel} onClick={() => tap(() => {
        const next = [...slots]; next[i] = " "; onChange(next.join("").trimEnd());
      })}>{letter === " " ? <span aria-hidden="true">·</span> : letter}</button>)}
    </div>
    <button type="button" disabled={!value.trim()} onClick={() => onChange("")} className="min-h-11 px-2 text-sm font-bold underline disabled:opacity-40">Clear word</button>
    <span className="sr-only" aria-live="polite">Your word: {value.trim() || "empty"}</span>
  </div>;
}
