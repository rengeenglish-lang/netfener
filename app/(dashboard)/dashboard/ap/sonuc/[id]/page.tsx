import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getAuthContext } from "@/server/auth/context";
import { resultForStudent } from "@/server/services/ap.service";
import { ApPracticeNotice } from "@/components/ap/ApNotice";
import { AP_HOME } from "@/lib/ap";

export const metadata: Metadata = { title: "AP Deneme Sonucu" };

export default async function ApResultPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await getAuthContext();
  if (!user) return null;
  const result = await resultForStudent(user, id).catch(() => null);
  if (!result) notFound();
  return (
    <main className="mx-auto max-w-3xl space-y-6">
      <Link href={AP_HOME} className="text-sm font-bold underline">← AP denemelerim</Link>
      <section className="dashboard-panel">
        <p className="eyebrow">Sonuç</p>
        <h1 className="page-title mt-2">{result.mockTitle}</h1>
        <ApPracticeNotice className="mt-2" />
        {result.status === "MARKED" ? (
          <p className="mt-4 text-3xl font-black">{result.score} <span className="text-lg text-[color:var(--muted)]">/ {result.maxScore} puan</span></p>
        ) : result.status === "SUBMITTED" ? (
          <p className="mt-4 rounded-xl bg-sky-50 px-4 py-3 text-sm text-sky-900">Denemen teslim edildi ve öğretmeninin değerlendirme sırasında. Sonuç hazır olunca bildirim ve e-posta alacaksın.</p>
        ) : (
          <p className="mt-4 text-sm">Bu deneme hâlâ devam ediyor. <Link href={`/ap/sinav/${result.id}`} className="font-bold underline">Devam et</Link></p>
        )}
      </section>
      {result.items.length ? (
        <ol className="space-y-3">
          {result.items.map((q, i) => (
            <li key={q.id} className="dashboard-panel">
              <p className="flex justify-between gap-3 text-xs font-bold text-[color:var(--muted)]"><span>Soru {i + 1} · {q.type === "MCQ" ? "Çoktan seçmeli" : "Yazılı"}</span><span>{q.score} / {q.marks}</span></p>
              <p className="mt-2 whitespace-pre-line font-semibold">{q.prompt}</p>
              <p className="mt-2 text-sm"><span className="font-bold">Cevabın: </span>{q.type === "MCQ" ? (q.response ? `${q.response}) ${q.choices["ABCDEF".indexOf(q.response)] ?? ""}` : "Boş") : <span className="whitespace-pre-line">{q.response || "Boş"}</span>}</p>
              {q.comment ? <p className="mt-2 rounded-lg bg-slate-50 px-3 py-2 text-sm"><span className="font-bold">Öğretmen notu: </span>{q.comment}</p> : null}
            </li>
          ))}
        </ol>
      ) : null}
    </main>
  );
}
