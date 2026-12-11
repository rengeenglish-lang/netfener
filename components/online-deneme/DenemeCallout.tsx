import Link from "next/link";
import { Timer } from "lucide-react";
import { releasedCount } from "@/lib/online-denemeler/catalog";
import { listHref, type Track } from "@/lib/online-denemeler/tracks";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

/** L("Denemeler", "Mocks") block shown under Pratik for YDS and YÖKDİL: full 80-question tests with a live timer. */
export async function DenemeCallout({ track, signedIn }: { track: Track; signedIn: boolean }) {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const count = releasedCount(track);
  const target = listHref(track);
  const href = signedIn ? target : `/register?next=${encodeURIComponent(target)}`;
  return (
    <section aria-labelledby={`denemeler-${track.slug}`} className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[color:var(--border)] bg-[color:var(--surface)] p-6">
      <div className="flex min-w-0 items-start gap-4">
        <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-[color:var(--accent-soft)] text-[color:var(--accent-strong)]">
          <Timer aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <p className="text-xs font-bold uppercase tracking-[.14em] text-[color:var(--muted)]">{L("Denemeler", "Mocks")}</p>
          <h2 id={`denemeler-${track.slug}`} className="mt-0.5 text-lg font-extrabold text-[color:var(--foreground)]">
            {count ? L(`${count} tam ${track.name} denemesi`, `${count} full ${track.name} mocks`) : L(`${track.name} denemeleri hazırlanıyor`, `${track.name} mocks are being prepared`)}
          </h2>
          <p className="mt-1 text-sm text-[color:var(--muted)]">{L("80 soru, 180 dakika, e-sınav ekranına benzer geri sayım. Bitirince puanın ve tüm çözümler açılır. İlk deneme üyelere ücretsiz.", "80 questions, 180 minutes, a countdown like the e-exam screen. When you finish, your score and all solutions open. The first mock is free for members.")}</p>
        </div>
      </div>
      {count ? (
        <Link href={href} className="primary-button">
          {signedIn ? L("Denemelere git", "Go to the mocks") : L("Üye ol, denemeleri gör", "Sign up to see the mocks")}
        </Link>
      ) : null}
    </section>
  );
}
