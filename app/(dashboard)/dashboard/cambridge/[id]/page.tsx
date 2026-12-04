import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getAuthContext } from "@/server/auth/context";
import { db } from "@/server/db";
import type { scorePaper } from "@/lib/cambridge/scoring";
import { cambridgeTestHref } from "@/content/cambridge-tests/registry";

export const metadata = { title: "Cambridge Çalışma Sonucu" };
export default async function CambridgeResult({ params }: { params: Promise<{ id: string }> }) {
  const user = await getAuthContext(true);
  if (!user) redirect("/sign-in?next=%2Fdashboard%2Fcambridge");
  const attempt = await db.cambridgeAttempt.findFirst({ where: { id: (await params).id, userId: user.id } });
  if (!attempt) notFound();
  const result = attempt.result as unknown as ReturnType<typeof scorePaper>;
  return <main className="space-y-6">
    <Link className="font-bold underline" href="/dashboard/cambridge">← Cambridge çalışmalarım</Link>
    <h1 className="text-3xl font-black">{attempt.title}</h1>
    <p>{attempt.paperName} · {attempt.completedAt.toLocaleString("tr-TR", { timeZone: "Europe/Istanbul" })}</p>
    <p className="text-2xl font-black">{attempt.total ? `${attempt.correct} / ${attempt.total}` : "Yazma çalışması kaydedildi"}</p>
    {result.parts.map((part, i) => <section key={i} className="space-y-3 rounded-2xl border bg-white p-5">
      <h2 className="text-xl font-bold">{part.title}{part.marks.length ? ` · ${part.marks.filter(m => m.ok).length}/${part.marks.length}` : ""}</h2>
      {part.writing !== null ? <><p>Yazma cevabın — otomatik puanlanmadı</p><p className="whitespace-pre-wrap break-words rounded-xl bg-slate-50 p-4">{part.writing || "Cevap verilmedi"}</p></> : <ol className="space-y-3">{part.marks.map((mark, n) => <li key={n} className="rounded-xl bg-slate-50 p-3 break-words">
        <p className={mark.ok ? "font-bold text-emerald-800" : "font-bold text-rose-800"}>{n + 1}. {mark.ok ? "✓ Doğru" : "✗ Yanlış / boş"}</p>
        {mark.question && <p className="font-semibold">{mark.question}</p>}
        <p>Cevabın: {mark.given || "Cevap verilmedi"}</p><p>Doğru cevap: {mark.right}</p>
      </li>)}</ol>}
    </section>)}
    <Link className="inline-block rounded-xl border px-4 py-3 font-bold" href={cambridgeTestHref(attempt.testId, attempt.paperId)}>Tekrar çöz</Link>
  </main>;
}
