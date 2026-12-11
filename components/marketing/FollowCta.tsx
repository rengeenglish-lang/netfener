import { SOCIAL_LINKS } from "@/lib/social";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

/** Small "follow us" card: daily words and exam tips on Telegram, plus the study group. */
export async function FollowCta({ className = "" }: { className?: string }) {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  return (
    <aside className={`rounded-2xl border border-[color:var(--border)] bg-[color:var(--surface)] p-5 ${className}`}>
      <p className="text-sm font-black">{L("Her gün yeni kelime ve sınav ipucu", "A new word and exam tip every day")}</p>
      <p className="mt-1 text-sm leading-6 text-[color:var(--muted)]">
        {L("Telegram kanalımızda günlük sorular ve çalışma önerileri paylaşıyoruz; sohbet grubunda sorularını sorabilirsin.", "We share daily questions and study tips on our Telegram channel; ask your questions in the chat group.")}
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <a href={SOCIAL_LINKS.telegramChannel} target="_blank" rel="noopener noreferrer" className="rounded-full bg-[color:var(--brand)] px-4 py-2 text-sm font-bold text-white transition hover:opacity-90">
          {L("Kanalı takip et", "Follow the channel")}
        </a>
        <a href={SOCIAL_LINKS.telegramGroup} target="_blank" rel="noopener noreferrer" className="rounded-full border border-[color:var(--border-strong)] px-4 py-2 text-sm font-bold transition hover:border-[color:var(--brand)]">
          {L("Sohbet grubuna katıl", "Join the chat group")}
        </a>
      </div>
    </aside>
  );
}
