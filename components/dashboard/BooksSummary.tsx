import Link from "next/link";
import { listSelectedEbooks } from "@/server/services/ebook-library.service";
import { findNetfenerEbook } from "@/lib/netfener-ebooks";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";
export async function BooksSummary({ userId }: { userId: string }) {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const selected = await listSelectedEbooks(userId);
  if (!selected.length) return null;
  const first = findNetfenerEbook(selected[0].bookSlug);
  return <section className="dashboard-panel mb-6 flex flex-wrap items-center justify-between gap-4" aria-label={L("Kitapların", "Your books")}>
    <div><p className="eyebrow">{L("Kitapların hazır", "Your books are ready")}</p><h2 className="mt-1 text-lg font-semibold">{first?.title ?? L("Kütüphanen", "Your library")}{selected.length > 1 ? L(` ve ${selected.length - 1} kitap daha`, ` and ${selected.length - 1} more`) : ""}</h2><p className="mt-1 text-sm text-[color:var(--muted)]">{L("Online okuma, PDF indirme ve basılı kitap seçeneklerin.", "Read online, download PDFs or order printed copies.")}</p></div><Link className="primary-button" href="/dashboard/books">{L("Kitaplarımı aç", "Open my books")}</Link>
  </section>;
}
