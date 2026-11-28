"use client";

import { useId, useRef, useState, type PointerEvent } from "react";
import Image from "next/image";
import { Eraser, Undo2 } from "lucide-react";
import type { Scene } from "@/content/cambridge-tests/types";
import { SCENE_BG } from "./Pictures";
import { connectLine } from "./line-matching";

export const LINE_COLOURS = ["#e11d48", "#2563eb", "#16a34a", "#9333ea", "#ea580c", "#0891b2", "#ca8a04"];
const PIC_TOP = 12;
const PIC_HEIGHT = 76;
type Endpoint = { kind: "name"; i: number } | { kind: "tag"; tag: string };
type Point = { x: number; y: number };
type Props = {
  scene: Scene; names: string[]; value: (string | undefined)[];
  onChange: (nameIndex: number, tag: string | undefined) => void;
  marks?: boolean[]; correct?: string[];
};
function namePositions(n: number) {
  const top = Math.ceil(n / 2);
  const row = (count: number, y: number) => Array.from({ length: count }, (_, i) => ({ x: (i + 1) * 100 / (count + 1), y }));
  return [...row(top, 5), ...row(n - top, 95)];
}

/** Pointer drawing and tap/keyboard matching share the same answer updates. */
export function LinesBoard({ scene, names, value, onChange, marks, correct }: Props) {
  const helpId = useId();
  const board = useRef<HTMLDivElement>(null);
  const gesture = useRef<{ source: Endpoint; x: number; y: number; moved: boolean; id: number } | null>(null);
  const suppressClick = useRef(false);
  const [picked, setPicked] = useState<Endpoint | null>(null);
  const [preview, setPreview] = useState<{ source: Endpoint; point: Point } | null>(null);
  const [history, setHistory] = useState<(string | undefined)[][]>([]);
  const [announcement, setAnnouncement] = useState("");
  const readOnly = marks !== undefined;
  const spots = namePositions(names.length);
  const people = scene.items.filter((item) => item.tag);
  const at = (tag: string): Point | undefined => {
    const item = people.find((person) => person.tag === tag);
    return item ? { x: item.x, y: PIC_TOP + item.y * PIC_HEIGHT / 100 } : undefined;
  };
  const origin = (endpoint: Endpoint) => endpoint.kind === "name" ? spots[endpoint.i] : at(endpoint.tag);
  const apply = (next: (string | undefined)[]) => {
    next.forEach((tag, i) => { if (value[i] !== tag) onChange(i, tag); });
  };
  const remember = () => setHistory((past) => [...past.slice(-29), [...value]]);
  const join = (i: number, tag: string) => {
    if (readOnly) return;
    remember();
    apply(connectLine(value, i, tag));
    setPicked(null);
    setAnnouncement(value[i] === tag ? `${names[i]} connection removed.` : `${names[i]} connected to ${people.find((p) => p.tag === tag)?.description ?? `person ${tag}`}.`);
  };
  const tap = (endpoint: Endpoint) => {
    if (readOnly) return;
    if (endpoint.kind === "name" && picked?.kind === "tag") join(endpoint.i, picked.tag);
    else if (endpoint.kind === "tag" && picked?.kind === "name") join(picked.i, endpoint.tag);
    else setPicked((previous) => JSON.stringify(previous) === JSON.stringify(endpoint) ? null : endpoint);
  };
  const start = (event: PointerEvent<HTMLButtonElement>, source: Endpoint) => {
    if (readOnly || !event.isPrimary || event.button !== 0) return;
    suppressClick.current = false;
    gesture.current = { source, x: event.clientX, y: event.clientY, moved: false, id: event.pointerId };
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const move = (event: PointerEvent<HTMLButtonElement>) => {
    const active = gesture.current;
    if (!active || active.id !== event.pointerId) return;
    if (Math.hypot(event.clientX - active.x, event.clientY - active.y) < 5 && !active.moved) return;
    active.moved = true;
    const rect = board.current!.getBoundingClientRect();
    setPreview({ source: active.source, point: { x: (event.clientX - rect.left) / rect.width * 100, y: (event.clientY - rect.top) / rect.height * 100 } });
  };
  const cancel = () => { gesture.current = null; setPreview(null); setPicked(null); };
  const finish = (event: PointerEvent<HTMLButtonElement>) => {
    const active = gesture.current;
    if (!active || active.id !== event.pointerId) return;
    if (active.moved) {
      suppressClick.current = true;
      const target = document.elementFromPoint(event.clientX, event.clientY)?.closest<HTMLElement>("[data-match-kind]");
      if (target && board.current?.contains(target)) {
        if (active.source.kind === "name" && target.dataset.matchKind === "tag") join(active.source.i, target.dataset.matchTag!);
        if (active.source.kind === "tag" && target.dataset.matchKind === "name") join(Number(target.dataset.matchIndex), active.source.tag);
      }
    }
    gesture.current = null;
    setPreview(null);
  };
  const handlers = (endpoint: Endpoint) => ({
    onPointerDown: (event: PointerEvent<HTMLButtonElement>) => start(event, endpoint),
    onPointerMove: move, onPointerUp: finish,
    onPointerCancel: () => { suppressClick.current = true; cancel(); },
    onLostPointerCapture: () => { gesture.current = null; setPreview(null); },
    onClick: (event: React.MouseEvent<HTMLButtonElement>) => {
      if (event.detail !== 0 && suppressClick.current) { suppressClick.current = false; return; }
      tap(endpoint);
    },
  });
  const previewStart = preview && origin(preview.source);
  return (
    <div className="space-y-3" onKeyDown={(event) => { if (event.key === "Escape") { suppressClick.current = true; cancel(); } }}>
      <p id={helpId} className="text-sm font-semibold text-slate-600">{readOnly ? "Review your connections below." : "Drag a name to a person, or select a name and then a person. Use Tab and Enter on a keyboard. Escape cancels a selection."}</p>
      <div ref={board} data-testid="lines-board" className="relative mx-auto w-full max-w-4xl select-none" style={{ aspectRatio: scene.artwork ? `${scene.artwork.width / scene.artwork.height * PIC_HEIGHT / 100}` : "16 / 11" }}>
        <div className="absolute inset-x-0 overflow-hidden rounded-3xl bg-white shadow-md ring-4 ring-white" style={{ top: `${PIC_TOP}%`, height: `${PIC_HEIGHT}%`, background: SCENE_BG[scene.bg] }}>
          {scene.artwork ? <Image {...scene.artwork} alt={scene.artwork.alt} sizes="(max-width: 896px) 100vw, 896px" draggable={false} className="h-full w-full object-contain" /> : scene.items.map((item, i) => !item.tag && <span key={i} aria-hidden="true" className="absolute -translate-x-1/2 -translate-y-1/2 leading-none" style={{ left: `${item.x}%`, top: `${item.y}%`, fontSize: `${item.size ?? 2}rem` }}>{item.e}</span>)}
        </div>
        <svg className="pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          {marks && correct?.map((tag, i) => {
            const b = at(tag); const a = spots[i];
            return marks[i] || !a || !b ? null : <line key={`correct-${i}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="#475569" strokeWidth={3} strokeDasharray="2 6" vectorEffect="non-scaling-stroke" />;
          })}
          {value.map((tag, i) => {
            const a = spots[i]; const b = tag && at(tag);
            if (!a || !b) return null;
            return <g key={i}>
              <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="white" strokeWidth={7} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
              <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={marks ? marks[i] ? "#15803d" : "#dc2626" : LINE_COLOURS[i % LINE_COLOURS.length]} strokeWidth={4} strokeLinecap="round" strokeDasharray={marks && !marks[i] ? "6 5" : undefined} vectorEffect="non-scaling-stroke" />
            </g>;
          })}
          {preview && previewStart && <line x1={previewStart.x} y1={previewStart.y} x2={preview.point.x} y2={preview.point.y} stroke="#0e7490" strokeWidth={4} strokeDasharray="5 4" strokeLinecap="round" vectorEffect="non-scaling-stroke" />}
        </svg>
        {people.map((item) => {
          const tag = item.tag!; const p = at(tag)!;
          const owner = value.findIndex((v) => v === tag);
          const active = picked?.kind === "tag" && picked.tag === tag;
          const colour = active ? "#0f172a" : owner >= 0 ? LINE_COLOURS[owner % LINE_COLOURS.length] : "#0e7490";
          return <button key={tag} type="button" {...handlers({ kind: "tag", tag })} data-match-kind="tag" data-match-tag={tag}
            disabled={readOnly} aria-label={`${item.description ?? `Person ${tag}`}${owner >= 0 ? `, joined to ${names[owner]}` : ""}`} aria-pressed={active} aria-describedby={helpId}
            className="absolute flex min-h-11 min-w-11 -translate-x-1/2 -translate-y-1/2 touch-none items-center justify-center rounded-full focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-cyan-700"
            style={{ left: `${p.x}%`, top: `${p.y}%` }}>
            {scene.artwork ? <span className="h-5 w-5 rounded-full border-[3px] border-white shadow-md" style={{ background: colour, boxShadow: active || owner >= 0 ? `0 0 0 3px ${colour}` : undefined }} /> : <span style={{ fontSize: `${item.size ?? 2}rem`, borderRadius: "50%", boxShadow: active || owner >= 0 ? `0 0 0 3px ${colour}` : undefined }}>{item.e}</span>}
          </button>;
        })}
        {names.map((name, i) => {
          const active = picked?.kind === "name" && picked.i === i;
          const colour = LINE_COLOURS[i % LINE_COLOURS.length];
          return <button key={name} type="button" {...handlers({ kind: "name", i })} data-match-kind="name" data-match-index={i}
            disabled={readOnly} aria-pressed={active} aria-describedby={helpId} aria-label={`${name}${value[i] ? `, joined to person ${value[i]}` : ""}${marks ? marks[i] ? ", correct" : ", incorrect" : ""}`}
            className="absolute min-h-11 -translate-x-1/2 -translate-y-1/2 touch-none rounded-2xl border-[3px] px-3 py-1 text-base font-black shadow-sm focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-cyan-700 sm:px-4 sm:text-xl"
            style={{ left: `${spots[i].x}%`, top: `${spots[i].y}%`, borderColor: colour, background: active ? colour : "white", color: active ? "white" : "#1e293b" }}>{name}{marks && <span aria-hidden="true"> {marks[i] ? "✓" : "✕"}</span>}</button>;
        })}
      </div>
      <p role="status" className="sr-only">{announcement}</p>
      {!readOnly && <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white p-3 text-sm">
        <p className="font-semibold text-slate-600">{picked ? picked.kind === "name" ? `${names[picked.i]}: select a person.` : "Now select a name." : `${value.filter(Boolean).length} / ${names.length} connected`}</p>
        <div className="flex gap-2">
          <button type="button" disabled={!history.length} onClick={() => { const previous = history.at(-1); if (!previous) return; apply(previous); setHistory((past) => past.slice(0, -1)); cancel(); setAnnouncement("Last change undone."); }} className="inline-flex min-h-11 items-center gap-2 rounded-xl border px-3 font-bold disabled:opacity-40 focus-visible:outline-2"><Undo2 size={16} /> Undo</button>
          <button type="button" disabled={!value.some(Boolean)} onClick={() => { remember(); apply(names.map(() => undefined)); cancel(); setAnnouncement("All connections cleared."); }} className="inline-flex min-h-11 items-center gap-2 rounded-xl border px-3 font-bold disabled:opacity-40 focus-visible:outline-2"><Eraser size={16} /> Clear lines</button>
        </div>
      </div>}
    </div>
  );
}
