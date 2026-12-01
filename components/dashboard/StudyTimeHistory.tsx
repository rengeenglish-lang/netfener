import Link from "next/link";
import { studyTimeHistory } from "@/server/services/study-time.service";
import { formatStudyTime, STUDY_CATEGORIES, type StudyCategory } from "@/lib/study-time";

export async function StudyTimeHistory({ userId, page = 1 }: { userId: string; page?: number }) {
  const { days, categories, sessions } = await studyTimeHistory(userId, page);
  const date = (value: Date) => value.toLocaleDateString("tr-TR", { timeZone: "UTC" });
  const instant = (value: Date) => value.toLocaleString("tr-TR", { timeZone: "Europe/Istanbul" });
  return <section className="dashboard-panel mt-6 space-y-5">
    <h2 className="section-title">Günlük Çalışma Süresi</h2>
    <p className="text-sm text-[color:var(--muted)]">Aktif çalışma süreleri Türkiye saatine göre kaydedilir ve iki yıl saklanır. Gizli sekmeler ve iki dakika işlem yapılmayan sayfalar duraklatılır. Açık sayfadaki oynayan ses/video da çalışmaya dahildir. Süre, öğrenme veya tamamlama kanıtı değildir.</p>
    {!days.length && <p>Henüz günlük çalışma kaydı yok. Giriş yaparak bir konu, e-kitap, kelime çalışması veya test açınca kayıt başlar. Önceki çalışmaların günlük süreleri geriye dönük oluşturulmaz.</p>}
    <table className="w-full text-left text-sm">
      <caption className="sr-only">Günlere göre toplam aktif çalışma süresi ve çalışma türleri</caption>
      <thead><tr className="border-b"><th scope="col" className="py-3">Gün</th><th scope="col">Aktif süre / dağılım</th></tr></thead>
      <tbody>{days.slice(0, 30).map(row => <tr key={row.day.toISOString()} className="border-b align-top">
        <th scope="row" className="py-3 pr-3 font-medium whitespace-nowrap">{date(row.day)}</th>
        <td className="py-3"><strong>{formatStudyTime(row._sum.seconds ?? 0)}</strong><ul className="mt-1 text-xs text-[color:var(--muted)]">{categories.filter(c => c.day.getTime() === row.day.getTime()).map(c => <li key={c.category}>{STUDY_CATEGORIES[c.category as StudyCategory]}: {formatStudyTime(c.seconds)}</li>)}</ul></td>
      </tr>)}</tbody>
    </table>
    <h3 className="text-lg font-bold">Çalışma Oturumları</h3>
    <p className="text-sm text-[color:var(--muted)]">Her materyal açılışı ayrı bir oturumdur. Başlangıç ve son etkinlik arasındaki tüm zaman çalışma sayılmaz. Kayıtlar yaklaşık 30 saniyede bir güncellenir; sayfayı yenileyerek son kayıtları görebilirsin.</p>
    {!sessions.length && <p>Henüz çalışma oturumu yok.</p>}
    <ol className="grid gap-3 sm:grid-cols-2">{sessions.slice(0, 30).map(s => <li key={s.id} className="rounded-xl border p-4 text-sm">
      <p className="font-bold">{STUDY_CATEGORIES[s.category as StudyCategory]} · {formatStudyTime(s.seconds)}</p>
      <dl className="mt-2 space-y-1"><div><dt className="inline">Açılış: </dt><dd className="inline">{instant(s.startedAt)}</dd></div><div><dt className="inline">Son etkinlik: </dt><dd className="inline">{instant(s.lastActiveAt)}</dd></div></dl>
      <Link href={s.path} className="mt-2 inline-block underline">Çalışma sayfasını aç</Link>
    </li>)}</ol>
    <nav aria-label="Çalışma kaydı sayfaları" className="flex gap-5">{page > 1 && <Link className="underline" href={`?studyPage=${page - 1}`}>← Önceki</Link>}{(days.length > 30 || sessions.length > 30) && <Link className="underline" href={`?studyPage=${page + 1}`}>Sonraki →</Link>}</nav>
  </section>;
}
