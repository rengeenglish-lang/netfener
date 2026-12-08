"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import type { ApSection } from "@/lib/ap";

type Subject = { id: string; name: string; isMath: boolean };

/** Mock details and its sections (name, directions, minutes); the sections can be added and removed. */
export function MockForm({
  action,
  subjects,
  initial,
  locked = false,
  submitLabel,
  images = [],
}: {
  action: (formData: FormData) => void | Promise<void>;
  subjects: Subject[];
  initial?: { subjectId: string; title: string; description: string | null; sections: ApSection[]; calculator: boolean; scratchNotes: boolean; reference: string | null; referenceImageId: string | null; breakMinutes: number };
  /** Images uploaded to this mock (for the reference sheet); none on a new mock. */
  images?: { id: string; label: string }[];
  /** Students have started: the subject, section count and times stay as they are. */
  locked?: boolean;
  submitLabel: string;
}) {
  const [sections, setSections] = useState<ApSection[]>(initial?.sections.length ? initial.sections : [{ title: "Section I: Multiple choice", directions: "", minutes: 45 }]);
  const [subjectId, setSubjectId] = useState(initial?.subjectId ?? subjects[0]?.id ?? "");
  const isMath = subjects.find((s) => s.id === subjectId)?.isMath ?? false;
  const set = (i: number, patch: Partial<ApSection>) => setSections((all) => all.map((s, j) => (j === i ? { ...s, ...patch } : s)));
  return (
    <form action={action} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm font-bold">
          Subject
          <select name="subjectId" value={subjectId} onChange={(e) => setSubjectId(e.target.value)} disabled={Boolean(initial)} className="mt-1 w-full rounded-lg border px-3 py-2 font-normal">
            {subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
          {initial ? <input type="hidden" name="subjectId" value={subjectId} /> : null}
        </label>
        <label className="block text-sm font-bold">
          Mock title
          <input name="title" required defaultValue={initial?.title} maxLength={200} className="mt-1 w-full rounded-lg border px-3 py-2 font-normal" />
        </label>
      </div>
      <label className="block text-sm font-bold">
        Description (optional)
        <textarea name="description" rows={2} defaultValue={initial?.description ?? ""} className="mt-1 w-full rounded-lg border px-3 py-2 font-normal" />
      </label>
      <fieldset className="space-y-3">
        <legend className="text-sm font-bold">Sections (each has its own time and directions)</legend>
        {sections.map((s, i) => (
          <div key={i} className="grid gap-2 rounded-xl border p-3 sm:grid-cols-[1fr_110px_auto]">
            <input name="sectionTitle" required aria-label={`Section ${i + 1} name`} value={s.title} onChange={(e) => set(i, { title: e.target.value })} placeholder={`Section ${i + 1} name`} className="rounded-lg border px-3 py-2" />
            <input name="sectionMinutes" type="number" min={1} max={600} required aria-label={`Section ${i + 1} time (minutes)`} value={s.minutes} readOnly={locked} onChange={(e) => set(i, { minutes: Number(e.target.value) })} className="rounded-lg border px-3 py-2" />
            <button type="button" disabled={locked || sections.length === 1} onClick={() => setSections((all) => all.filter((_, j) => j !== i))} aria-label={`Remove section ${i + 1}`} className="rounded-lg border px-3 disabled:opacity-40"><Trash2 size={16} aria-hidden="true" /></button>
            <textarea name="sectionDirections" rows={2} aria-label={`Section ${i + 1} directions`} value={s.directions} onChange={(e) => set(i, { directions: e.target.value })} placeholder="Directions" className="rounded-lg border px-3 py-2 sm:col-span-3" />
          </div>
        ))}
        {!locked ? <button type="button" onClick={() => setSections((all) => [...all, { title: "", directions: "", minutes: 30 }])} className="ghost-button inline-flex items-center gap-1.5 text-xs"><Plus size={14} aria-hidden="true" /> Add section</button> : <p className="text-xs text-[color:var(--muted)]">Students have started, so the number of sections and their times are fixed.</p>}
      </fieldset>
      <fieldset className="rounded-xl border p-3">
        <legend className="px-1 text-sm font-bold">Reference sheet (formulas, constants, tables) shown on screen during the mock</legend>
        <textarea name="reference" rows={4} defaultValue={initial?.reference ?? ""} aria-label="Reference sheet text" placeholder="e.g. v = v₀ + at" className="w-full rounded-lg border px-3 py-2 font-mono text-sm" />
        {images.length ? (
          <label className="mt-2 flex items-center gap-2 text-sm font-bold">
            Reference image
            <select name="referenceImageId" defaultValue={initial?.referenceImageId ?? ""} className="min-w-0 flex-1 rounded-lg border px-2 py-1.5 font-normal">
              <option value="">None</option>
              {images.map((i) => <option key={i.id} value={i.id}>{i.label}</option>)}
            </select>
          </label>
        ) : (
          <>
            <input type="hidden" name="referenceImageId" value={initial?.referenceImageId ?? ""} />
            {initial ? <p className="mt-1 text-xs text-[color:var(--muted)]">Upload an image in the Images section to use a picture of a formula sheet.</p> : null}
          </>
        )}
      </fieldset>
      <label className="flex flex-wrap items-center gap-2 text-sm font-bold">
        Break between sections
        <input name="breakMinutes" type="number" min={0} max={60} defaultValue={initial?.breakMinutes ?? 10} className="w-20 rounded-lg border px-2 py-1.5 font-normal" />
        <span className="font-normal text-[color:var(--muted)]">minutes (0 = no time limit; the next section starts by itself when a timed break ends)</span>
      </label>
      <div className="flex flex-wrap gap-5 text-sm font-semibold">
        <label className={`flex items-center gap-2 ${isMath ? "" : "opacity-50"}`}><input type="checkbox" name="calculator" defaultChecked={initial?.calculator} disabled={!isMath} /> Calculator (math subjects)</label>
        <label className="flex items-center gap-2"><input type="checkbox" name="scratchNotes" defaultChecked={initial?.scratchNotes} /> Scratch notes</label>
      </div>
      <button type="submit" className="primary-button">{submitLabel}</button>
    </form>
  );
}
