import Link from "next/link";
import { redirect } from "next/navigation";
import { getAuthContext } from "@/server/auth/context";
import { db } from "@/server/db";
import { shields } from "@/content/cambridge-tests/registry";

export const metadata = { title: "Cambridge Çalışmalarım" };
export default async function CambridgeHistory({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const user = await getAuthContext(true);
  if (!user) redirect("/sign-in?next=%2Fdashboard%2Fcambridge");
  const requested = Number((await searchParams).page);
  const page = Number.isInteger(requested) && requested > 0 ? Math.min(requested, 10000) : 1;
  const attempts = await db.cambridgeAttempt.findMany({ where: { userId: user.id }, orderBy: [{ completedAt: "desc" }, { id: "desc" }], skip: (page - 1) * 20, take: 21,
    select: { id: true, title: true, paperName: true, level: true, correct: true, total: true, completedAt: true } });
  return <main className="space-y-6">
    <h1 className="text-3xl font-black">Cambridge Çalışmalarım</h1>
    <p>Tamamladığın testler, cevapların ve bölüm sonuçların burada saklanır. Yazma cevapları otomatik puanlanmaz.</p>
    <Link className="inline-block rounded-xl border px-4 py-3 font-bold" href="/cambridge/testler">Yeni bir test çöz</Link>
    {!attempts.length && <p className="rounded-2xl bg-white p-6">Henüz kaydedilmiş bir çalışma yok. Giriş yapmışken bir testi tamamlayarak başlayabilirsin.</p>}
    <div className="grid gap-4 md:grid-cols-2">{attempts.slice(0, 20).map(a => <Link key={a.id} href={`/dashboard/cambridge/${a.id}`} className="rounded-2xl border bg-white p-5 shadow-sm focus-visible:outline-2">
      <h2 className="font-bold">{a.title}</h2><p>{a.paperName}</p>
      <p className="mt-2 text-xl font-black">{a.total ? `${a.correct} / ${a.total}` : "Yazma çalışması"}</p>
      {a.total > 0 && ["starters", "movers", "flyers"].includes(a.level) && <p>{shields(a.correct / a.total)} / 5 kalkan</p>}
      <time className="text-sm text-slate-600" dateTime={a.completedAt.toISOString()}>{a.completedAt.toLocaleString("tr-TR", { timeZone: "Europe/Istanbul" })}</time>
      <p className="mt-3 font-bold underline">Cevaplarımı incele →</p>
    </Link>)}</div>
    <nav aria-label="Sonuç sayfaları" className="flex gap-4">{page > 1 && <Link href={`?page=${page - 1}`}>← Önceki</Link>}{attempts.length > 20 && <Link href={`?page=${page + 1}`}>Sonraki →</Link>}</nav>
  </main>;
}
