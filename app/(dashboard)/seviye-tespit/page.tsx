import type { Metadata } from "next";
import Link from "next/link";
import { BarChart3, PlusCircle, RotateCcw } from "lucide-react";
import { getAuthContext } from "@/server/auth/context";
import { db } from "@/server/db";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return { title: t(locale, "Seviye Tespit", "Placement Test") };
}

const ACTIONS = (L: (tr: string, en: string) => string) => [
  { href: "/seviye-tespit/tekrar", title: L("Tekrar Çöz", "Retake"), copy: L("Daha önce çözdüğün bir seviye tespit sınavını aynı sorularla yeniden çöz ve gelişimini gör.", "Retake a placement test you did before with the same questions and see your progress."), icon: RotateCcw },
  { href: "/seviye-tespit/yeni", title: L("Yeni Test", "New test"), copy: L("Genel İngilizce (CEFR A1–C2), IELTS / TOEFL / PTE veya YDS & YÖKDİL için yeni bir seviye tespit sınavına başla.", "Start a new placement test for General English (CEFR A1–C2), IELTS / TOEFL / PTE or YDS & YÖKDİL."), icon: PlusCircle },
  { href: "/seviye-tespit/sonuclar", title: L("Sonuçlar ve Analiz", "Results and analysis"), copy: L("Tüm seviye tespit sonuçlarını, konu bazlı güçlü ve zayıf yönlerini incele.", "Look at all your placement results and your strengths and weaknesses by topic."), icon: BarChart3 },
] as const;

export default async function SeviyeTespitHubPage() {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const user = await getAuthContext();
  if (!user) return null;
  const [inProgress, completedCount] = await Promise.all([
    db.diagnosticAttempt.findFirst({
      where: { userId: user.id, kind: "FULL_DIAGNOSTIC", status: "IN_PROGRESS" },
      include: { examType: true },
      orderBy: { startedAt: "desc" },
    }),
    db.diagnosticAttempt.count({ where: { userId: user.id, kind: "FULL_DIAGNOSTIC", status: "COMPLETED" } }),
  ]);

  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-10 sm:px-6">
      <p className="eyebrow">{L("Seviye Tespit", "Placement test")}</p>
      <h1 className="page-title">{L("Seviyeni ölç, eksiklerini gör.", "Measure your level, see your gaps.")}</h1>
      <p className="page-copy">{L("Seviye tespit sınavları ücretsizdir ve gerçek bir puan yerine eksiklerini bulmak için tasarlanmıştır.", "Placement tests are free and designed to find your gaps rather than give a real score.")}</p>

      {inProgress ? (
        <div className="dashboard-panel mt-6 flex flex-wrap items-center justify-between gap-3 border-2 border-[color:var(--brand)]">
          <p className="text-sm font-bold">{L(`Yarım kalan bir ${inProgress.examType.name} seviye tespit sınavın var.`, `You have an unfinished ${inProgress.examType.name} placement test.`)}</p>
          <Link href={`/dashboard/sinav/${inProgress.id}`} className="primary-button text-xs">{L("Kaldığın Yerden Devam Et", "Continue where you left off")}</Link>
        </div>
      ) : null}

      <div className="mt-8 grid gap-4 md:grid-cols-3">
        {ACTIONS(L).map(({ href, title, copy, icon: Icon }) => (
          <Link key={href} href={href} className="dashboard-panel flex flex-col gap-3 transition hover:-translate-y-0.5 hover:border-[color:var(--accent)]">
            <span className="grid size-12 place-items-center rounded-2xl bg-[color:var(--brand-soft)] text-[color:var(--accent-strong)]">
              <Icon size={22} aria-hidden="true" />
            </span>
            <span className="text-lg font-extrabold">{title}</span>
            <span className="text-sm leading-6 text-[color:var(--muted)]">{copy}</span>
            {href === "/seviye-tespit/tekrar" || href === "/seviye-tespit/sonuclar" ? (
              <span className="mt-auto text-xs font-bold text-[color:var(--accent-strong)]">{completedCount} {L("tamamlanmış sınav", "completed tests")}</span>
            ) : null}
          </Link>
        ))}
      </div>
    </main>
  );
}
