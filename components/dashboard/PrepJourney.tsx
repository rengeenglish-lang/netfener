import Link from "next/link";
import { Target, ClipboardCheck, Search, ListChecks, Rocket, ArrowRight, CheckCircle2 } from "lucide-react";
import { db } from "@/server/db";
import { getActiveGoal } from "@/server/services/diagnostic-goals.service";
import { getTodayItem } from "@/server/services/study-roadmap.service";
import { intlLocale, t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

const STEPS = (L: (tr: string, en: string) => string) => [
  { title: L("Hedef Puanını Belirle", "Set your target score"), description: L("Sınavın için mevcut seviyeni, hedef puanını ve sınav tarihini belirle.", "For your exam, set your current level, target score and exam date."), icon: Target },
  { title: L("Seviye Tespiti", "Placement test"), description: L("Kısa bir sınavla eksiklerini tespit edelim.", "Let's find your gaps with a short test."), icon: ClipboardCheck },
  { title: L("Eksiklerini Gör", "See your gaps"), description: L("Hangi konuda ne kadar geliştiğini net biçimde gör.", "See clearly how far you have come in each topic."), icon: Search },
  { title: L("Kişisel Planını Oluştur", "Build your plan"), description: L("Sana özel, öncelik sırasına göre bir çalışma planı oluşturulur.", "A study plan made for you, in order of priority."), icon: ListChecks },
  { title: L("Çalışmaya Başla", "Start studying"), description: L("Ücretsiz ve premium kaynaklarla, canlı derslerle çalış.", "Study with free and premium resources and live lessons."), icon: Rocket },
];

export async function PrepJourney({ userId }: { userId: string }) {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const goal = await getActiveGoal(userId);

  if (!goal) {
    return (
      <section aria-labelledby="prep-journey-title" className="dashboard-panel">
        <h2 id="prep-journey-title" className="section-title !text-xl">{L("Hazırlık yolunuz", "Your preparation path")}</h2>
        <p className="section-copy text-sm">{L("Hedefinizi belirleyin, size özel hazırlık yolunuzu görün.", "Set your goal and see a preparation path made for you.")}</p>
        <div className="mt-5 grid gap-3 md:grid-cols-3 lg:grid-cols-5">
          {STEPS(L).map((step, i) => (
            <Link
              key={step.title}
              href={i === 0 ? "/seviye-tespit/hedef" : "#"}
              aria-disabled={i !== 0}
              className={`focus-ring rounded-xl border p-5 transition ${i === 0 ? "border-[color:var(--border)] hover:border-[color:var(--accent)] hover:bg-[color:var(--brand-soft)]" : "cursor-default border-dashed border-[color:var(--border)] opacity-60"}`}
            >
              <span className="mb-4 flex items-center justify-between text-[color:var(--accent)]">
                <step.icon size={22} aria-hidden="true" />
                <span className="text-xs font-bold">0{i + 1}</span>
              </span>
              <h3 className="text-sm font-bold">{step.title}</h3>
              <p className="mt-2 text-xs leading-6 text-[color:var(--muted)]">{i === 0 ? step.description : L("Önceki adım tamamlanınca açılır.", "Opens when the previous step is done.")}</p>
            </Link>
          ))}
        </div>
      </section>
    );
  }

  const completedDiagnostic = await db.diagnosticAttempt.findFirst({
    where: { userId, goalId: goal.id, kind: "FULL_DIAGNOSTIC", status: "COMPLETED" },
    orderBy: { completedAt: "desc" },
  });

  if (!completedDiagnostic) {
    const inProgress = await db.diagnosticAttempt.findFirst({
      where: { userId, goalId: goal.id, kind: "FULL_DIAGNOSTIC", status: "IN_PROGRESS" },
    });
    return (
      <section aria-labelledby="prep-journey-title" className="dashboard-panel">
        <h2 id="prep-journey-title" className="section-title !text-xl">{L("Hazırlık yolunuz", "Your preparation path")}</h2>
        <p className="section-copy flex items-center gap-2 text-sm text-[color:var(--success)]">
          <CheckCircle2 size={16} /> {L("Hedef belirlendi", "Goal set")}: {goal.examType.name} · {L("Hedef puan", "Target score")} {goal.targetScoreRaw}
        </p>
        <div className="mt-5 rounded-xl border-2 border-[color:var(--brand)] bg-[color:var(--brand-soft)] p-5">
          <h3 className="text-sm font-bold">{L("Şimdi seviye tespitini tamamla", "Now finish the placement test")}</h3>
          <p className="mt-2 text-xs leading-6 text-[color:var(--muted)]">{L("Eksiklerini görebilmemiz için kısa bir sınavı tamamlaman gerekiyor.", "Finish a short test so we can see your gaps.")}</p>
          <Link href="/seviye-tespit/basla" className="primary-button mt-4">
            {inProgress ? L("Sınava Devam Et", "Continue the test") : L("Seviye Tespit Sınavını Başlat", "Start the placement test")} <ArrowRight size={16} />
          </Link>
        </div>
      </section>
    );
  }

  const todayItem = await getTodayItem(userId, goal.id);

  return (
    <section aria-labelledby="prep-journey-title" className="dashboard-panel">
      <h2 id="prep-journey-title" className="section-title !text-xl">{L("Hazırlık Durumun", "Your preparation status")}</h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-[color:var(--border)] p-4">
          <p className="text-xs font-bold uppercase tracking-wide text-[color:var(--muted)]">{L("Hedefin", "Your goal")}</p>
          <p className="mt-1 text-lg font-extrabold">{goal.examType.name} · {goal.targetScoreRaw}</p>
          {goal.targetDate ? <p className="mt-1 text-xs text-[color:var(--muted)]">{L("Hedef tarih", "Target date")}: {goal.targetDate.toLocaleDateString(intlLocale(locale))}</p> : null}
        </div>
        <div className="rounded-xl border border-[color:var(--border)] p-4">
          <p className="text-xs font-bold uppercase tracking-wide text-[color:var(--muted)]">{L("Son Seviye Tespiti", "Last placement test")}</p>
          <p className="mt-1 text-lg font-extrabold">{completedDiagnostic.completedAt?.toLocaleDateString(intlLocale(locale))}</p>
          <Link href={`/dashboard/sonuc/${completedDiagnostic.id}`} className="mt-1 inline-block text-xs font-semibold text-[color:var(--accent-strong)] hover:underline">
            {L("Sonuçları Gör", "See results")}
          </Link>
        </div>
      </div>
      {todayItem ? (
        <Link href="/dashboard/plan" className="ghost-button mt-4">{L("Tüm Hazırlık Planını Gör", "See the full study plan")} <ArrowRight size={16} /></Link>
      ) : (
        <p className="mt-4 text-sm font-semibold text-[color:var(--success)]">{L("Şu anda belirgin bir eksiğin yok — harika gidiyorsun!", "No clear gaps right now — you're doing great!")}</p>
      )}
    </section>
  );
}
