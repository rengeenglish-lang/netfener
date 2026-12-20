import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { apViewer, requireApStaff } from "@/server/auth/context";
import { attemptForMarking } from "@/server/services/ap.service";
import { markQuestionAction } from "@/app/actions/ap";
import { FlashMessage } from "@/components/ap/ApNotice";
import { wordCount } from "@/lib/ap";
import { ApImageById } from "@/components/ap/ApMedia";
import { RichText } from "@/components/ap/RichText";
import { QuestionIndex, QUESTION_CARD_TARGET } from "@/components/ap/QuestionIndex";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return { title: t(locale, "AP denemesini değerlendir", "Mark AP attempt") };
}

/** Each answer beside its question, key and rubric; written answers get a score and a comment. */
export default async function ApMarkAttemptPage({ params, searchParams }: { params: Promise<{ attemptId: string }>; searchParams: Promise<{ ok?: string; hata?: string }> }) {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const user = await apViewer(await requireApStaff());
  const [{ attemptId }, { ok, hata }] = await Promise.all([params, searchParams]);
  const attempt = await attemptForMarking(user, attemptId).catch(() => null);
  if (!attempt) notFound();
  const open = attempt.status === "SUBMITTED";
  const mcqUnmarked = attempt.items.some((i) => i.type === "MCQ" && i.score === null);
  const total = attempt.items.reduce((s, i) => s + (i.score ?? 0), 0);
  const max = attempt.items.reduce((s, i) => s + i.marks, 0);
  return (
    <main lang={locale} className="space-y-6">
      {attempt.status === "MARKED" ? <Link href={`/admin/ap/sonuclar?mock=${attempt.mockId}`} className="text-sm font-bold underline">{L("← Sonuçlar", "← Results")}</Link> : <Link href={`/admin/ap/degerlendirme?mock=${attempt.mockId}`} className="text-sm font-bold underline">{L("← Değerlendirme sırası", "← Marking queue")}</Link>}
      <FlashMessage ok={ok} error={hata} />
      <section className="dashboard-panel">
        <p className="eyebrow">{attempt.mockTitle}</p>
        <h1 className="page-title mt-1">{attempt.studentName}</h1>
        <p className="mt-1 text-sm text-[color:var(--muted)]">
          {attempt.status === "MARKED" ? L("Değerlendirildi", "Marked") : L("Değerlendirme bekliyor", "Awaiting marking")} · {L(`şu ana kadar ${total} / ${max} puan · sekme değişimi: ${attempt.tabSwitches} (yalnızca bilgi için)`, `${total} / ${max} marks so far · tab switches: ${attempt.tabSwitches} (for information only)`)}
        </p>
        {open && mcqUnmarked ? <p className="mt-2 text-sm font-semibold text-amber-800">{L("Çoktan seçmeli cevaplar henüz değerlendirilmedi:", "Multiple-choice answers are not marked yet:")} <Link href={`/admin/ap/${attempt.mockId}`} className="underline">{L("deneme sayfasında Değerlendir’e basın", "press Mark on the mock’s page")}</Link>.</p> : null}
      </section>
      <QuestionIndex items={attempt.items.map((q, i) => ({ id: q.id, number: i + 1, note: q.type === "MCQ" ? (q.score === null ? "" : `${q.score}/${q.marks}`) : q.score === null ? L("değerlendirilmedi", "unmarked") : `${q.score}/${q.marks}` }))} />
      <ol className="space-y-3">
        {attempt.items.map((q, i) => (
          <li key={q.id} id={`q-${q.id}`} className={`dashboard-panel grid gap-4 lg:grid-cols-2 ${QUESTION_CARD_TARGET}`}>
            <div>
              <p className="text-xs font-bold text-[color:var(--muted)]">{L(`Soru ${i + 1}`, `Question ${i + 1}`)} · {attempt.sections[q.section]?.title} · {q.type === "MCQ" ? L("Çoktan seçmeli", "Multiple choice") : L("Açık uçlu", "Free response")} · {q.marks} {L("puan", q.marks === 1 ? "mark" : "marks")}{q.flagged ? L(" · öğrenci işaretledi", " · flagged by the student") : ""}</p>
              {q.stimulus ? <p className="mt-2 whitespace-pre-line rounded-lg bg-slate-50 px-3 py-2 text-sm"><RichText text={q.stimulus} /></p> : null}
              {q.stimulusImageId ? <ApImageById id={q.stimulusImageId} /> : null}
              <p className="mt-2 whitespace-pre-line font-semibold"><RichText text={q.prompt} /></p>
              {q.imageId ? <ApImageById id={q.imageId} /> : null}
              {q.type === "MCQ" ? (
                <ul className="mt-2 space-y-0.5 text-sm">{q.choices.map((c, ci) => { const l = "ABCDEF"[ci]; return <li key={l} className={l === q.answerKey ? "font-bold text-emerald-700" : ""}>{l}) <RichText text={c} />{l === q.answerKey ? " ✓" : ""}{q.choiceImageIds[ci] ? <ApImageById id={q.choiceImageIds[ci]!} /> : null}</li>; })}</ul>
              ) : q.rubric ? (
                <p className="mt-2 whitespace-pre-line rounded-lg bg-slate-50 px-3 py-2 text-sm"><b>{L("Puanlama ölçütü: ", "Rubric: ")}</b>{q.rubric}</p>
              ) : null}
            </div>
            <div>
              <p className="text-xs font-bold text-[color:var(--muted)]">{L("Öğrencinin cevabı", "Student’s answer")}{q.type === "FRQ" && q.response ? ` · ${wordCount(q.response)} ${L("kelime", "words")}` : ""}</p>
              <div className="mt-2 min-h-12 whitespace-pre-line rounded-lg border px-3 py-2 text-sm">{q.response || <span className="text-[color:var(--muted)]">{L("Cevap yok", "No answer")}</span>}</div>
              {q.type === "MCQ" ? (
                <p className="mt-2 text-sm font-bold">{q.score === null ? L("Henüz değerlendirilmedi", "Not marked yet") : `${q.score} / ${q.marks}`}</p>
              ) : (
                <form action={markQuestionAction.bind(null, attempt.id, q.id)} className="mt-3 space-y-2">
                  <label className="flex items-center gap-2 text-sm font-bold">{L("Puan", "Score")}
                    <input type="number" name="score" min={0} max={q.marks} step={0.5} required defaultValue={q.score ?? ""} disabled={!open} className="w-24 rounded-lg border px-2 py-1.5 font-normal" />
                    <span className="font-normal text-[color:var(--muted)]">/ {q.marks}</span>
                  </label>
                  <label className="block text-sm font-bold">{L("Yorum", "Comment")}
                    <textarea name="comment" rows={3} defaultValue={q.comment ?? ""} disabled={!open} className="mt-1 w-full rounded-lg border px-3 py-2 font-normal" />
                  </label>
                  {open ? <button type="submit" className="primary-button text-xs">{L("Kaydet", "Save")}</button> : null}
                </form>
              )}
            </div>
          </li>
        ))}
      </ol>
    </main>
  );
}
