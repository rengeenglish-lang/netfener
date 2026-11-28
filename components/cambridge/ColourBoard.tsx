"use client";
import { useState } from "react";
import type { ListenColour } from "@/content/cambridge-tests/types";
import { COLOUR_CSS, SceneView } from "./Pictures";

type Selection = { tag: string; colour: string };
/** Choose a question and a colour, then tap its object directly in the picture. */
export function ColourBoard({ task, value, onChange }: { task: ListenColour; value: Selection[]; onChange: (index: number, tag: string, colour: string) => void }) {
  const [active, setActive] = useState(0);
  const [colour, setColour] = useState("");
  const [history, setHistory] = useState<Selection[][]>([]);
  const [message, setMessage] = useState("");
  const items = task.scene.items.filter((item) => item.tag);
  const marks = Object.fromEntries(value.filter((v) => v.tag && v.colour).map((v) => [v.tag, v.colour]));
  const save = () => setHistory((past) => [...past.slice(-29), value.map((v) => ({ ...v }))]);
  const paint = (tag: string) => {
    if (!colour) { setMessage("Choose a colour first."); return; }
    save();
    value.forEach((v, i) => { if (i !== active && v.tag === tag) onChange(i, "", ""); });
    onChange(active, tag, colour);
    setMessage(`Question ${active + 1}: object ${tag} marked ${colour}.`);
  };
  return <div className="space-y-4">
    <p className="font-semibold text-slate-600">Choose a question and a colour, then tap the object in the picture.</p>
    <div className="flex flex-wrap gap-2" aria-label="Question to colour">
      {value.map((v, i) => <button key={i} type="button" aria-pressed={active === i} onClick={() => { setActive(i); setColour(v.colour); }} className={`min-h-11 rounded-xl border-2 px-3 font-bold ${active === i ? "border-slate-800 bg-amber-100" : "border-slate-200 bg-white"}`}>{i + 1}{v.tag && ` · ${v.tag} · ${v.colour}`}</button>)}
    </div>
    <div className="flex flex-wrap gap-2" aria-label="Colour palette">
      {task.colours.map((c) => <button key={c} type="button" aria-pressed={colour === c} onClick={() => setColour(c)} className={`flex min-h-11 items-center gap-2 rounded-xl border-2 bg-white px-3 font-semibold ${colour === c ? "border-slate-800" : "border-slate-200"}`}><span className="h-5 w-5 rounded-full border border-black/20" style={{ background: COLOUR_CSS[c] }} />{c}</button>)}
    </div>
    <div className="relative mx-auto max-w-2xl">
      <SceneView scene={task.scene} label="Picture to colour" marks={marks} />
      {items.map((item) => <button key={item.tag} type="button" onClick={() => paint(item.tag!)} aria-label={`Colour ${item.description ?? `object ${item.tag}`}${marks[item.tag!] ? `, currently ${marks[item.tag!]}` : ""}`} className="absolute min-h-11 min-w-11 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-white/70 font-black shadow focus-visible:outline-4 focus-visible:outline-cyan-700" style={{ left: `${item.x}%`, top: `${item.y}%`, background: marks[item.tag!] ? COLOUR_CSS[marks[item.tag!]] : undefined, color: ["black", "blue", "purple", "brown"].includes(marks[item.tag!]) ? "white" : "#0f172a" }}>{item.tag}</button>)}
    </div>
    <p role="status" className="text-sm font-semibold text-slate-600">{message || `Question ${active + 1}${colour ? ` · ${colour}` : " · choose a colour"}`}</p>
    <div className="flex gap-2">
      <button type="button" disabled={!history.length} onClick={() => { const previous = history.at(-1); if (!previous) return; previous.forEach((v, i) => onChange(i, v.tag, v.colour)); setHistory((past) => past.slice(0, -1)); setMessage("Last change undone."); }} className="min-h-11 rounded-xl border bg-white px-4 font-bold disabled:opacity-40">Undo colour</button>
      <button type="button" disabled={!value.some((v) => v.tag)} onClick={() => { save(); value.forEach((_, i) => onChange(i, "", "")); setMessage("All colour marks cleared."); }} className="min-h-11 rounded-xl border bg-white px-4 font-bold disabled:opacity-40">Clear colours</button>
    </div>
  </div>;
}
