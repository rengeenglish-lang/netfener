"use client";

import { useState } from "react";
import { ExamAddButton } from "@/components/exams/ExamAddButton";
import { PreviewButton } from "@/components/access/PreviewButton";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { t } from "@/lib/i18n";
import { ExamBand, ExamFacts, type ExamFact } from "./ExamFacts";

export type YokdilField = { code: string; slug: string; label: string; labelEn: string; colour: string; added: boolean; facts: ExamFact[] };

/** YÖKDİL as one card: pick the field (Sosyal, Sağlık, Fen) and the buttons act on that field. */
export function YokdilCard({ fields, hasPlan, signedIn }: { fields: YokdilField[]; hasPlan: boolean; signedIn: boolean }) {
  const locale = useLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const [code, setCode] = useState((fields.find((f) => f.added) ?? fields[0]).code);
  const field = fields.find((f) => f.code === code) ?? fields[0];
  const name = L(field.label, field.labelEn);
  return (
    <article className="flex flex-col overflow-hidden rounded-3xl border border-[color:var(--border)] bg-[color:var(--surface)] shadow-[0_10px_30px_rgb(var(--shadow-rgb)/.06)] lg:col-span-2">
      <ExamBand name="YÖKDİL" sub={L("Üç alan, tek kart", "Three fields, one card")} colour={field.colour} tag={field.added ? L("Eklendi ✓", "Added ✓") : hasPlan ? L("Planında", "In your plan") : L("Ücretsiz önizleme", "Free preview")} />
      <div className="flex flex-1 flex-col p-5">
        <p className="text-sm leading-6 text-[color:var(--muted)]">{L("Alanını seç: okuma, cloze ve çeviri soruları o alanın metinleriyle gelir.", "Pick your field: reading, cloze and translation questions come with that field's texts.")}</p>
        <div className="mt-3 flex flex-wrap gap-2" role="radiogroup" aria-label={L("YÖKDİL alanı", "YÖKDİL field")}>
          {fields.map((f) => (
            <button key={f.code} type="button" role="radio" aria-checked={f.code === code} onClick={() => setCode(f.code)} className="rounded-full border-2 px-3.5 py-1.5 text-sm font-black transition" style={f.code === code ? { background: f.colour, borderColor: f.colour, color: "#fff" } : { borderColor: "var(--border)" }}>
              {L(f.label, f.labelEn)}{f.added ? " ✓" : ""}
            </button>
          ))}
        </div>
        <ExamFacts facts={field.facts} />
        <div className="mt-5 flex flex-wrap items-center gap-2 pt-0 sm:mt-auto sm:pt-5">
          <ExamAddButton key={field.code} code={field.code} name={`YÖKDİL ${name}`} colour={field.colour} added={field.added} dashboardHref={`/exams/${field.slug}`} />
          {hasPlan ? null : <PreviewButton name={L(`YÖKDİL ${name} önizlemesi`, `YÖKDİL ${name} preview`)} previewHref={`/konu-anlatim?exam=${field.slug}`} signedIn={signedIn} itemWord={["konu", "topics"]} />}
        </div>
      </div>
    </article>
  );
}
