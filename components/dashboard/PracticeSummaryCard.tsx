import Link from "next/link";
import { Flame, Mic } from "lucide-react";
import { practiceSummary } from "@/server/services/practice-progress.service";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

/** İngilizce pratik on the student dashboard: streak and XP, or an invitation to start. */
export async function PracticeSummaryCard({ userId }: { userId: string }) {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const s = await practiceSummary(userId);
  const started = s.totalXp > 0;
  return (
    <section className="dashboard-panel mb-6 flex flex-wrap items-center justify-between gap-4" aria-label={L("İngilizce pratik", "English practice")}>
      <div className="flex items-start gap-4">
        <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-[color:var(--accent-soft)] text-[color:var(--accent-strong)]"><Mic size={22} aria-hidden="true" /></span>
        <div>
          <p className="eyebrow">{L("İngilizce pratik", "English practice")}</p>
          {started ? (
            <>
              <h2 className="mt-1 flex items-center gap-2 text-lg font-semibold"><Flame size={18} className={s.streak ? "text-orange-500" : "text-[color:var(--muted)]"} aria-hidden="true" />{L(`${s.streak} günlük seri`, `${s.streak}-day streak`)}<span className="text-sm font-medium text-[color:var(--muted)]">· {L(`en uzun ${s.bestStreak}`, `best ${s.bestStreak}`)}</span></h2>
              <p className="mt-1 text-sm text-[color:var(--muted)]">{L(`Bugün ${s.todayXp} XP · bu hafta ${s.weekXp} XP · toplam ${s.totalXp} XP`, `Today ${s.todayXp} XP · this week ${s.weekXp} XP · ${s.totalXp} XP in total`)}</p>
            </>
          ) : (
            <>
              <h2 className="mt-1 text-lg font-semibold">{L("Her gün 10 dakika İngilizce", "Ten minutes of English a day")}</h2>
              <p className="mt-1 text-sm text-[color:var(--muted)]">{L("Hikâye, dil bilgisi, kelime, konuşma ve kelime oyunlarıyla A1'den C2'ye pratik yap; ilerlemen hesabına kaydedilir.", "Practise from A1 to C2 with stories, grammar, vocabulary, speaking and word games; your progress is saved to your account.")}</p>
            </>
          )}
        </div>
      </div>
      <Link className="secondary-button" href="/ingilizce-pratik">{started ? L("Pratiğe devam et", "Continue practising") : L("Pratiğe başla", "Start practising")}</Link>
    </section>
  );
}
