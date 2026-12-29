"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import type { ApSection } from "@/lib/ap";
import { t } from "@/lib/i18n";
import { useLocale } from "@/components/i18n/LocaleProvider";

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
  const locale = useLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const [sections, setSections] = useState<ApSection[]>(initial?.sections.length ? initial.sections : [{ title: "Section I: Multiple choice", directions: "", minutes: 45 }]);
  const [subjectId, setSubjectId] = useState(initial?.subjectId ?? subjects[0]?.id ?? "");
  const isMath = subjects.find((s) => s.id === subjectId)?.isMath ?? false;
  const set = (i: number, patch: Partial<ApSection>) => setSections((all) => all.map((s, j) => (j === i ? { ...s, ...patch } : s)));
  return (
    <form action={action} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm font-bold">
          {L("Ders", "Subject")}
          <select name="subjectId" value={subjectId} onChange={(e) => setSubjectId(e.target.value)} disabled={Boolean(initial)} className="mt-1 w-full rounded-lg border px-3 py-2 font-normal">
            {subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
          {initial ? <input type="hidden" name="subjectId" value={subjectId} /> : null}
        </label>
        <label className="block text-sm font-bold">
          {L("Deneme adı", "Mock title")}
          <input name="title" required defaultValue={initial?.title} maxLength={200} className="mt-1 w-full rounded-lg border px-3 py-2 font-normal" />
        </label>
      </div>
      <label className="block text-sm font-bold">
        {L("Açıklama (isteğe bağlı)", "Description (optional)")}
        <textarea name="description" rows={2} defaultValue={initial?.description ?? ""} className="mt-1 w-full rounded-lg border px-3 py-2 font-normal" />
      </label>
      <fieldset className="space-y-3">
        <legend className="text-sm font-bold">{L("Bölümler (her birinin kendi süresi ve yönergeleri var)", "Sections (each has its own time and directions)")}</legend>
        {sections.map((s, i) => (
          <div key={i} className="grid gap-2 rounded-xl border p-3 sm:grid-cols-[1fr_110px_auto]">
            <input name="sectionTitle" required aria-label={L(`Bölüm ${i + 1} adı`, `Section ${i + 1} name`)} value={s.title} onChange={(e) => set(i, { title: e.target.value })} placeholder={L(`Bölüm ${i + 1} adı`, `Section ${i + 1} name`)} className="rounded-lg border px-3 py-2" />
            <input name="sectionMinutes" type="number" min={1} max={600} required aria-label={L(`Bölüm ${i + 1} süresi (dakika)`, `Section ${i + 1} time (minutes)`)} value={s.minutes} readOnly={locked} onChange={(e) => set(i, { minutes: Number(e.target.value) })} className="rounded-lg border px-3 py-2" />
            <button type="button" disabled={locked || sections.length === 1} onClick={() => setSections((all) => all.filter((_, j) => j !== i))} aria-label={L(`Bölüm ${i + 1}’i kaldır`, `Remove section ${i + 1}`)} className="rounded-lg border px-3 disabled:opacity-40"><Trash2 size={16} aria-hidden="true" /></button>
            <textarea name="sectionDirections" rows={2} aria-label={L(`Bölüm ${i + 1} yönergeleri`, `Section ${i + 1} directions`)} value={s.directions} onChange={(e) => set(i, { directions: e.target.value })} placeholder={L("Yönergeler", "Directions")} className="rounded-lg border px-3 py-2 sm:col-span-3" />
          </div>
        ))}
        {!locked ? <button type="button" onClick={() => setSections((all) => [...all, { title: "", directions: "", minutes: 30 }])} className="ghost-button inline-flex items-center gap-1.5 text-xs"><Plus size={14} aria-hidden="true" /> {L("Bölüm ekle", "Add section")}</button> : <p className="text-xs text-[color:var(--muted)]">{L("Öğrenciler başladığı için bölüm sayısı ve süreleri sabit.", "Students have started, so the number of sections and their times are fixed.")}</p>}
      </fieldset>
      <fieldset className="rounded-xl border p-3">
        <legend className="px-1 text-sm font-bold">{L("Deneme sırasında ekranda gösterilen formül sayfası (formüller, sabitler, tablolar)", "Reference sheet (formulas, constants, tables) shown on screen during the mock")}</legend>
        <textarea name="reference" rows={4} defaultValue={initial?.reference ?? ""} aria-label={L("Formül sayfası metni", "Reference sheet text")} placeholder={L("örn. v = v₀ + at", "e.g. v = v₀ + at")} className="w-full rounded-lg border px-3 py-2 font-mono text-sm" />
        {images.length ? (
          <label className="mt-2 flex items-center gap-2 text-sm font-bold">
            {L("Formül sayfası görseli", "Reference image")}
            <select name="referenceImageId" defaultValue={initial?.referenceImageId ?? ""} className="min-w-0 flex-1 rounded-lg border px-2 py-1.5 font-normal">
              <option value="">{L("Yok", "None")}</option>
              {images.map((i) => <option key={i.id} value={i.id}>{i.label}</option>)}
            </select>
          </label>
        ) : (
          <>
            <input type="hidden" name="referenceImageId" value={initial?.referenceImageId ?? ""} />
            {initial ? <p className="mt-1 text-xs text-[color:var(--muted)]">{L("Formül sayfasının resmini kullanmak için Görseller bölümünden bir görsel yükleyin.", "Upload an image in the Images section to use a picture of a formula sheet.")}</p> : null}
          </>
        )}
      </fieldset>
      <label className="flex flex-wrap items-center gap-2 text-sm font-bold">
        {L("Bölümler arası mola", "Break between sections")}
        <input name="breakMinutes" type="number" min={0} max={60} defaultValue={initial?.breakMinutes ?? 10} className="w-20 rounded-lg border px-2 py-1.5 font-normal" />
        <span className="font-normal text-[color:var(--muted)]">{L("dakika (0 = süre sınırı yok; süreli mola bitince sonraki bölüm kendiliğinden başlar)", "minutes (0 = no time limit; the next section starts by itself when a timed break ends)")}</span>
      </label>
      <div className="flex flex-wrap gap-5 text-sm font-semibold">
        <label className={`flex items-center gap-2 ${isMath ? "" : "opacity-50"}`}><input type="checkbox" name="calculator" defaultChecked={initial?.calculator} disabled={!isMath} /> {L("Hesap makinesi (matematik dersleri)", "Calculator (math subjects)")}</label>
        <label className="flex items-center gap-2"><input type="checkbox" name="scratchNotes" defaultChecked={initial?.scratchNotes} /> {L("Karalama notları", "Scratch notes")}</label>
      </div>
      <button type="submit" className="primary-button">{submitLabel}</button>
    </form>
  );
}
