import { CHOICE_LETTERS, type ApSection } from "@/lib/ap";

type Q = { section: number; type: "MCQ" | "FRQ"; prompt: string; choices: string[]; answerKey: string | null; rubric: string | null; marks: number; wordLimit: number | null };

/**
 * The fields of one question. Both kinds' fields are shown; the server keeps the ones that fit
 * the type. Once students have started, only the wording, the correct choice and the rubric change.
 */
export function QuestionFields({ sections, q, locked = false }: { sections: ApSection[]; q?: Q; locked?: boolean }) {
  const choices = CHOICE_LETTERS.slice(0, 5);
  return (
    <div className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-3">
        <label className="block text-xs font-bold">
          Bölüm
          <select name="section" defaultValue={q?.section ?? 0} disabled={locked} className="mt-1 w-full rounded-lg border px-2 py-2 font-normal">
            {sections.map((s, i) => <option key={i} value={i}>{i + 1}. {s.title}</option>)}
          </select>
          {locked ? <input type="hidden" name="section" value={q?.section ?? 0} /> : null}
        </label>
        <label className="block text-xs font-bold">
          Tür
          <select name="type" defaultValue={q?.type ?? "MCQ"} disabled={locked} className="mt-1 w-full rounded-lg border px-2 py-2 font-normal">
            <option value="MCQ">Çoktan seçmeli</option>
            <option value="FRQ">Yazılı cevap</option>
          </select>
          {locked ? <input type="hidden" name="type" value={q?.type} /> : null}
        </label>
        <label className="block text-xs font-bold">
          Puan
          <input name="marks" type="number" min={1} max={100} defaultValue={q?.marks ?? 1} readOnly={locked} className="mt-1 w-full rounded-lg border px-2 py-2 font-normal" />
        </label>
      </div>
      <label className="block text-xs font-bold">
        Soru
        <textarea name="prompt" required rows={3} defaultValue={q?.prompt} className="mt-1 w-full rounded-lg border px-3 py-2 font-normal" />
      </label>
      <fieldset className="rounded-xl border p-3">
        <legend className="px-1 text-xs font-bold">Çoktan seçmeli: seçenekler ve doğru cevap</legend>
        <div className="grid gap-2 sm:grid-cols-2">
          {choices.map((letter, i) => (
            <label key={letter} className="flex items-center gap-2 text-sm">
              <b className="w-4">{letter}</b>
              <input name="choice" defaultValue={q?.choices[i] ?? ""} readOnly={locked} aria-label={`Seçenek ${letter}`} className="w-full rounded-lg border px-2 py-1.5" />
            </label>
          ))}
          <label className="flex items-center gap-2 text-sm font-bold">
            Doğru cevap
            <select name="answerKey" defaultValue={q?.answerKey ?? ""} className="rounded-lg border px-2 py-1.5 font-normal">
              <option value="">Sonra gireceğim</option>
              {choices.map((l) => <option key={l} value={l}>{l}</option>)}
            </select>
          </label>
        </div>
      </fieldset>
      <fieldset className="grid gap-2 rounded-xl border p-3 sm:grid-cols-[140px_1fr]">
        <legend className="px-1 text-xs font-bold">Yazılı cevap: kelime sınırı ve değerlendirme ölçütü</legend>
        <input name="wordLimit" type="number" min={1} defaultValue={q?.wordLimit ?? ""} placeholder="Kelime sınırı" aria-label="Kelime sınırı" className="rounded-lg border px-2 py-1.5 text-sm" />
        <textarea name="rubric" rows={2} defaultValue={q?.rubric ?? ""} placeholder="Değerlendirme ölçütü (yalnızca sen görürsün)" aria-label="Değerlendirme ölçütü" className="rounded-lg border px-2 py-1.5 text-sm" />
      </fieldset>
    </div>
  );
}
