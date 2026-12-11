import type { Metadata } from "next";
import Link from "next/link";
import { getAuthContext } from "@/server/auth/context";
import { getLevelTestHistory } from "@/server/services/diagnostic-results.service";
import { retakeLevelTestAction } from "@/app/actions/level-test";
import { intlLocale, t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return { title: t(locale, "Seviye Tespit — Tekrar Çöz", "Placement Test — Retake") };
}

export default async function RetakeLevelTestPage({ searchParams }: { searchParams: Promise<{ hata?: string }> }) {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const user = await getAuthContext();
  if (!user) return null;
  const { hata } = await searchParams;
  const history = await getLevelTestHistory(user.id);

  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6">
      <Link href="/seviye-tespit" className="ghost-button mb-4 -ml-4">{L("← Seviye Tespit", "← Placement test")}</Link>
      <p className="eyebrow">{L("Tekrar Çöz", "Retake")}</p>
      <h1 className="page-title">{L("Önceki seviye tespit sınavların", "Your earlier placement tests")}</h1>
      <p className="page-copy">{L("Aynı soruları yeniden çözerek ne kadar ilerlediğini doğrudan karşılaştırabilirsin.", "Answer the same questions again to compare directly how far you have come.")}</p>
      {hata ? (
        <p role="alert" className="mt-4 rounded-xl bg-amber-50 p-4 text-sm font-semibold text-amber-800">
          {L("Bu sınavın soruları artık kullanılmıyor. Yeni bir test çözebilirsin.", "This test's questions are no longer used. You can take a new test.")}
        </p>
      ) : null}
      {history.length === 0 ? (
        <div className="learning-empty mt-6">
          <p className="font-bold">{L("Henüz tamamladığın bir seviye tespit sınavı yok.", "You haven't finished a placement test yet.")}</p>
          <Link href="/seviye-tespit/yeni" className="primary-button mt-5">{L("Yeni Test Başlat", "Start a new test")}</Link>
        </div>
      ) : (
        <ul className="mt-6 divide-y divide-[color:var(--border)] rounded-2xl border border-[color:var(--border)] bg-white">
          {history.map((a) => (
            <li key={a.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
              <div>
                <p className="text-sm font-bold">{a.examName} {L("Seviye Tespit", "placement test")}</p>
                <p className="mt-1 text-xs text-[color:var(--muted)]">
                  {a.completedAt?.toLocaleDateString(intlLocale(locale), { timeZone: "Europe/Istanbul" })} · {a.correct}/{a.total} {L("doğru", "correct")} · %{a.percentage}
                  {a.cefr ? ` · CEFR ${a.cefr}` : ""}
                </p>
              </div>
              <div className="flex gap-2">
                <Link href={`/dashboard/sonuc/${a.id}`} className="ghost-button text-xs">{L("Sonuç", "Result")}</Link>
                <form action={retakeLevelTestAction.bind(null, a.id)}>
                  <button type="submit" className="primary-button text-xs">{L("Tekrar Çöz", "Retake")}</button>
                </form>
              </div>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
