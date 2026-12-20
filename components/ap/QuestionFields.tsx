import { CHOICE_LETTERS, type ApSection } from "@/lib/ap";
import { ApImageField, type ImageOption } from "@/components/ap/ApImageField";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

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
  choiceImageIds?: (string | null)[];
};
export type { ImageOption };

/**
 * The fields of one question. Both kinds' fields are shown; the server keeps the ones that fit
 * the type. Once students have started, only the wording, the correct choice and the rubric change.
 */
export async function QuestionFields({ sections, images, q, locked = false }: { sections: ApSection[]; images: ImageOption[]; q?: Q; locked?: boolean }) {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const choices = CHOICE_LETTERS.slice(0, 5);
  return (
    <div className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-3">
        <label className="block text-xs font-bold">
          {L("Bölüm", "Section")}
          <select name="section" defaultValue={q?.section ?? 0} disabled={locked} className="mt-1 w-full rounded-lg border px-2 py-2 font-normal">
            {sections.map((s, i) => <option key={i} value={i}>{i + 1}. {s.title}</option>)}
          </select>
          {locked ? <input type="hidden" name="section" value={q?.section ?? 0} /> : null}
        </label>
        <label className="block text-xs font-bold">
          {L("Tür", "Type")}
          <select name="type" defaultValue={q?.type ?? "MCQ"} disabled={locked} className="mt-1 w-full rounded-lg border px-2 py-2 font-normal">
            <option value="MCQ">{L("Çoktan seçmeli", "Multiple choice")}</option>
            <option value="FRQ">{L("Açık uçlu", "Free response")}</option>
          </select>
          {locked ? <input type="hidden" name="type" value={q?.type} /> : null}
        </label>
        <label className="block text-xs font-bold">
          {L("Puan", "Marks")}
          <input name="marks" type="number" min={1} max={100} defaultValue={q?.marks ?? 1} readOnly={locked} className="mt-1 w-full rounded-lg border px-2 py-2 font-normal" />
        </label>
      </div>
      <fieldset className="rounded-xl border p-3">
        <legend className="px-1 text-xs font-bold">{L("Metin veya kaynak (isteğe bağlı): sorunun yanında, bölünmüş ekranda gösterilir", "Passage or source (optional): shown beside the question, split screen")}</legend>
        <textarea name="stimulus" rows={3} defaultValue={q?.stimulus ?? ""} aria-label={L("Metin veya kaynak", "Passage or source text")} placeholder={L("Metin, kaynak, veri veya senaryo", "Passage, source, data or scenario")} className="w-full rounded-lg border px-3 py-2 text-sm" />
        <ApImageField name="stimulusImageId" fileName="stimulusImageFile" images={images} value={q?.stimulusImageId} label={L("Metin görseli (grafik, tablo, kaynak)", "Passage image (graph, table, source)")} />
      </fieldset>
      <label className="block text-xs font-bold">
        {L("Soru", "Question")}
        <textarea name="prompt" required rows={3} defaultValue={q?.prompt} className="mt-1 w-full rounded-lg border px-3 py-2 font-normal" />
        <span className="mt-1 block font-normal text-[color:var(--muted)]">{L("Biçimlendirme (sorular, seçenekler, metinler):", "Formatting (questions, choices, passages):")} {L("```kod bloğu``` (ayrı satırlarda) · `kod` · **kalın** · *italik*", "```code block``` (on its own lines) · `code` · **bold** · *italic*")} · x^{"{2}"} · H_{"{2}"}O · {L("matematik (LaTeX):", "maths (LaTeX):")} {"$\\frac{1}{2}$"} · {"$$\\int_{0}^{1} x\\,dx$$"} · {L("tablo: her satır ayrı satırda", "table: one row per line")} <code>{"| $x$ | $f(x)$ |"}</code> <code>{"|---|---|"}</code> <code>{"| 0.9 | 6.80 |"}</code></span>
      </label>
      <ApImageField name="imageId" fileName="imageFile" images={images} value={q?.imageId} label={L("Soru görseli (grafik, şema, tablo)", "Question image (graph, diagram, table)")} />
      <fieldset className="rounded-xl border p-3">
        <legend className="px-1 text-xs font-bold">{L("Çoktan seçmeli: seçenekler ve doğru cevap", "Multiple choice: choices and correct answer")}</legend>
        <p className="mb-2 text-[11px] text-[color:var(--muted)]">{L("Bir seçenek yazı, görsel ya da ikisi olabilir (örneğin “Hangisi f’nin grafiği olabilir?” sorusunda her seçenek bir grafik).", "A choice can be text, a picture or both (e.g. for “Which could be the graph of f?” each choice is a graph).")}</p>
        <div className="grid gap-2 sm:grid-cols-2">
          {choices.map((letter, i) => (
            <div key={letter} className="rounded-lg border p-2">
              <label className="flex items-center gap-2 text-sm">
                <b className="w-4">{letter}</b>
                <input name="choice" defaultValue={q?.choices[i] ?? ""} readOnly={locked} aria-label={L(`${letter} seçeneği`, `Choice ${letter}`)} className="w-full rounded-lg border px-2 py-1.5" />
              </label>
              <ApImageField compact name={`choiceImageId${i}`} fileName={`choiceImageFile${i}`} images={images} value={q?.choiceImageIds?.[i]} disabled={locked} label={L(`${letter} görseli`, `${letter} image`)} />
            </div>
          ))}
          <label className="flex items-center gap-2 text-sm font-bold">
            {L("Doğru cevap", "Correct answer")}
            <select name="answerKey" defaultValue={q?.answerKey ?? ""} className="rounded-lg border px-2 py-1.5 font-normal">
              <option value="">{L("Sonra girilecek", "Enter later")}</option>
              {choices.map((l) => <option key={l} value={l}>{l}</option>)}
            </select>
          </label>
        </div>
      </fieldset>
      <fieldset className="grid gap-2 rounded-xl border p-3 sm:grid-cols-[140px_1fr]">
        <legend className="px-1 text-xs font-bold">{L("Açık uçlu: kelime sınırı ve puanlama ölçütü", "Free response: word limit and rubric")}</legend>
        <input name="wordLimit" type="number" min={1} defaultValue={q?.wordLimit ?? ""} placeholder={L("Kelime sınırı", "Word limit")} aria-label={L("Kelime sınırı", "Word limit")} className="rounded-lg border px-2 py-1.5 text-sm" />
        <textarea name="rubric" rows={2} defaultValue={q?.rubric ?? ""} placeholder={L("Puanlama ölçütü (yalnızca siz görürsünüz)", "Rubric (only you can see it)")} aria-label={L("Puanlama ölçütü", "Rubric")} className="rounded-lg border px-2 py-1.5 text-sm" />
      </fieldset>
    </div>
  );
}
