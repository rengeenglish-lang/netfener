import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireStaff } from "@/server/auth/context";
import { attemptForMarking } from "@/server/services/ap.service";
import { markQuestionAction } from "@/app/actions/ap";
import { FlashMessage } from "@/components/ap/ApNotice";
import { wordCount } from "@/lib/ap";

export const metadata: Metadata = { title: "AP denemesi değerlendirme" };

/** Each answer beside its question, key and rubric; written answers get a score and a comment. */
export default async function ApMarkAttemptPage({ params, searchParams }: { params: Promise<{ attemptId: string }>; searchParams: Promise<{ ok?: string; hata?: string }> }) {
  const user = await requireStaff();
  const [{ attemptId }, { ok, hata }] = await Promise.all([params, searchParams]);
  const attempt = await attemptForMarking(user, attemptId).catch(() => null);
  if (!attempt) notFound();
  const open = attempt.status === "SUBMITTED";
  const mcqUnmarked = attempt.items.some((i) => i.type === "MCQ" && i.score === null);
  const total = attempt.items.reduce((s, i) => s + (i.score ?? 0), 0);
  const max = attempt.items.reduce((s, i) => s + i.marks, 0);
  return (
    <main className="space-y-6">
      <Link href={`/admin/ap/degerlendirme?mock=${attempt.mockId}`} className="text-sm font-bold underline">← Değerlendirme sırası</Link>
      <FlashMessage ok={ok} error={hata} />
      <section className="dashboard-panel">
        <p className="eyebrow">{attempt.mockTitle}</p>
        <h1 className="page-title mt-1">{attempt.studentName}</h1>
        <p className="mt-1 text-sm text-[color:var(--muted)]">
          {attempt.status === "MARKED" ? "Değerlendirildi" : "Değerlendirme bekliyor"} · şu ana kadar {total} / {max} puan · sekme değişimi: {attempt.tabSwitches} (yalnızca bilgi)
        </p>
        {open && mcqUnmarked ? <p className="mt-2 text-sm font-semibold text-amber-800">Çoktan seçmeli sorular henüz puanlanmadı: <Link href={`/admin/ap/${attempt.mockId}`} className="underline">denemenin sayfasında Değerlendir&rsquo;e bas</Link>.</p> : null}
      </section>
      <ol className="space-y-3">
        {attempt.items.map((q, i) => (
          <li key={q.id} id={`q-${q.id}`} className="dashboard-panel grid gap-4 lg:grid-cols-2">
            <div>
              <p className="text-xs font-bold text-[color:var(--muted)]">Soru {i + 1} · {attempt.sections[q.section]?.title} · {q.type === "MCQ" ? "Çoktan seçmeli" : "Yazılı"} · {q.marks} puan{q.flagged ? " · öğrenci işaretledi" : ""}</p>
              <p className="mt-2 whitespace-pre-line font-semibold">{q.prompt}</p>
              {q.type === "MCQ" ? (
                <ul className="mt-2 space-y-0.5 text-sm">{q.choices.map((c, ci) => { const l = "ABCDEF"[ci]; return <li key={l} className={l === q.answerKey ? "font-bold text-emerald-700" : ""}>{l}) {c}{l === q.answerKey ? " ✓" : ""}</li>; })}</ul>
              ) : q.rubric ? (
                <p className="mt-2 whitespace-pre-line rounded-lg bg-slate-50 px-3 py-2 text-sm"><b>Ölçüt: </b>{q.rubric}</p>
              ) : null}
            </div>
            <div>
              <p className="text-xs font-bold text-[color:var(--muted)]">Öğrencinin cevabı{q.type === "FRQ" && q.response ? ` · ${wordCount(q.response)} kelime` : ""}</p>
              <div className="mt-2 min-h-12 whitespace-pre-line rounded-lg border px-3 py-2 text-sm">{q.response || <span className="text-[color:var(--muted)]">Boş</span>}</div>
              {q.type === "MCQ" ? (
                <p className="mt-2 text-sm font-bold">{q.score === null ? "Puanlanmadı" : `${q.score} / ${q.marks}`}</p>
              ) : (
                <form action={markQuestionAction.bind(null, attempt.id, q.id)} className="mt-3 space-y-2">
                  <label className="flex items-center gap-2 text-sm font-bold">Puan
                    <input type="number" name="score" min={0} max={q.marks} step={0.5} required defaultValue={q.score ?? ""} disabled={!open} className="w-24 rounded-lg border px-2 py-1.5 font-normal" />
                    <span className="font-normal text-[color:var(--muted)]">/ {q.marks}</span>
                  </label>
                  <label className="block text-sm font-bold">Yorum
                    <textarea name="comment" rows={3} defaultValue={q.comment ?? ""} disabled={!open} className="mt-1 w-full rounded-lg border px-3 py-2 font-normal" />
                  </label>
                  {open ? <button type="submit" className="primary-button text-xs">Kaydet</button> : null}
                </form>
              )}
            </div>
          </li>
        ))}
      </ol>
    </main>
  );
}
