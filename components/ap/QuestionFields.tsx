import { CHOICE_LETTERS, type ApSection } from "@/lib/ap";

type Q = {
  section: number;
  type: "MCQ" | "FRQ";
  prompt: string;
  choices: string[];
  answerKey: string | null;
  rubric: string | null;
  marks: number;
  wordLimit: number | null;
  stimulus: string | null;
  stimulusImageId: string | null;
  imageId: string | null;
};
export type ImageOption = { id: string; label: string };

/**
 * The fields of one question. Both kinds' fields are shown; the server keeps the ones that fit
 * the type. Once students have started, only the wording, the correct choice and the rubric change.
 */
export function QuestionFields({ sections, images, q, locked = false }: { sections: ApSection[]; images: ImageOption[]; q?: Q; locked?: boolean }) {
  const choices = CHOICE_LETTERS.slice(0, 5);
  return (
    <div className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-3">
        <label className="block text-xs font-bold">
          Section
          <select name="section" defaultValue={q?.section ?? 0} disabled={locked} className="mt-1 w-full rounded-lg border px-2 py-2 font-normal">
            {sections.map((s, i) => <option key={i} value={i}>{i + 1}. {s.title}</option>)}
          </select>
          {locked ? <input type="hidden" name="section" value={q?.section ?? 0} /> : null}
        </label>
        <label className="block text-xs font-bold">
          Type
          <select name="type" defaultValue={q?.type ?? "MCQ"} disabled={locked} className="mt-1 w-full rounded-lg border px-2 py-2 font-normal">
            <option value="MCQ">Multiple choice</option>
            <option value="FRQ">Free response</option>
          </select>
          {locked ? <input type="hidden" name="type" value={q?.type} /> : null}
        </label>
        <label className="block text-xs font-bold">
          Marks
          <input name="marks" type="number" min={1} max={100} defaultValue={q?.marks ?? 1} readOnly={locked} className="mt-1 w-full rounded-lg border px-2 py-2 font-normal" />
        </label>
      </div>
      <fieldset className="rounded-xl border p-3">
        <legend className="px-1 text-xs font-bold">Passage or source (optional): shown beside the question, split screen</legend>
        <textarea name="stimulus" rows={3} defaultValue={q?.stimulus ?? ""} aria-label="Passage or source text" placeholder="Passage, source, data or scenario" className="w-full rounded-lg border px-3 py-2 text-sm" />
        <label className="mt-2 flex items-center gap-2 text-xs font-bold">
          Passage image
          <ImageSelect name="stimulusImageId" images={images} value={q?.stimulusImageId} />
        </label>
      </fieldset>
      <label className="block text-xs font-bold">
        Question
        <textarea name="prompt" required rows={3} defaultValue={q?.prompt} className="mt-1 w-full rounded-lg border px-3 py-2 font-normal" />
        <span className="mt-1 block font-normal text-[color:var(--muted)]">Formatting (questions, choices, passages): ```code block``` (on its own lines) · `code` · **bold** · *italic* · x^{"{2}"} · H_{"{2}"}O</span>
      </label>
      <label className="flex items-center gap-2 text-xs font-bold">
        Question image (graph, diagram, table)
        <ImageSelect name="imageId" images={images} value={q?.imageId} />
      </label>
      <fieldset className="rounded-xl border p-3">
        <legend className="px-1 text-xs font-bold">Multiple choice: choices and correct answer</legend>
        <div className="grid gap-2 sm:grid-cols-2">
          {choices.map((letter, i) => (
            <label key={letter} className="flex items-center gap-2 text-sm">
              <b className="w-4">{letter}</b>
              <input name="choice" defaultValue={q?.choices[i] ?? ""} readOnly={locked} aria-label={`Choice ${letter}`} className="w-full rounded-lg border px-2 py-1.5" />
            </label>
          ))}
          <label className="flex items-center gap-2 text-sm font-bold">
            Correct answer
            <select name="answerKey" defaultValue={q?.answerKey ?? ""} className="rounded-lg border px-2 py-1.5 font-normal">
              <option value="">Enter later</option>
              {choices.map((l) => <option key={l} value={l}>{l}</option>)}
            </select>
          </label>
        </div>
      </fieldset>
      <fieldset className="grid gap-2 rounded-xl border p-3 sm:grid-cols-[140px_1fr]">
        <legend className="px-1 text-xs font-bold">Free response: word limit and rubric</legend>
        <input name="wordLimit" type="number" min={1} defaultValue={q?.wordLimit ?? ""} placeholder="Word limit" aria-label="Word limit" className="rounded-lg border px-2 py-1.5 text-sm" />
        <textarea name="rubric" rows={2} defaultValue={q?.rubric ?? ""} placeholder="Rubric (only you can see it)" aria-label="Rubric" className="rounded-lg border px-2 py-1.5 text-sm" />
      </fieldset>
    </div>
  );
}

function ImageSelect({ name, images, value }: { name: string; images: ImageOption[]; value?: string | null }) {
  return (
    <select name={name} defaultValue={value ?? ""} className="min-w-0 flex-1 rounded-lg border px-2 py-1.5 font-normal">
      <option value="">None</option>
      {images.map((i) => <option key={i.id} value={i.id}>{i.label}</option>)}
    </select>
  );
}
