import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, Lock, Search } from "lucide-react";
import { getAuthContext } from "@/server/auth/context";
import { searchSite, type SearchResult } from "@/server/services/site-search.service";
import { t } from "@/lib/i18n";
import { SITE_PAGES_EN } from "@/lib/site-search-pages";
import { getLocale } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return { title: t(locale, "Sitede Ara", "Search the site"), robots: { index: false, follow: true } };
}

type Props = { searchParams: Promise<{ q?: string }> };

/** English for the result kinds and unlock links the search service returns. */
const EN: Record<string, string> = {
  Blog: "Blog", Deneme: "Mock", "E-kitap": "E-book", "Konu anlatımı": "Lesson", Plan: "Plan", Sayfa: "Page", Sözlük: "Dictionary", "Ücretsiz kaynak": "Free resource",
  "Planları gör": "See the plans", "Giriş yap": "Sign in", "Önizle ve satın al": "Preview and buy",
};

function AccessBadge({ access, locale }: { access: SearchResult["access"]; locale: "tr" | "en" }) {
  const L = (tr: string, en: string) => t(locale, tr, en);
  if (access === "free") {
    return <span className="rounded-full bg-[color:var(--brand-soft)] px-2.5 py-0.5 text-xs font-bold text-[color:var(--accent-strong)]">{L("Ücretsiz", "Free")}</span>;
  }
  if (access === "granted") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-[color:var(--success-soft)] px-2.5 py-0.5 text-xs font-bold text-[color:var(--success)]">
        <CheckCircle2 size={13} aria-hidden="true" /> {L("Erişimin var", "You have access")}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-[color:var(--danger-soft)] px-2.5 py-0.5 text-xs font-bold text-[color:var(--danger)]">
      <Lock size={13} aria-hidden="true" /> {L("Erişimin yok", "No access")}
    </span>
  );
}

export default async function SearchPage({ searchParams }: Props) {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const q = ((await searchParams).q ?? "").trim().slice(0, 80);
  const user = await getAuthContext();
  const results = q.length >= 2 ? await searchSite(q, user ? { id: user.id, role: user.role } : null) : [];

  return (
    <main className="inner-page mx-auto w-full max-w-[900px] px-4 py-12 sm:px-6">
      <h1 className="page-title">{L("Sitede ara", "Search the site")}</h1>
      <form action="/ara" method="get" role="search" className="mt-5 flex gap-2">
        <label htmlFor="site-search" className="sr-only">{L("Aranacak kelime", "Search term")}</label>
        <input
          id="site-search"
          name="q"
          type="search"
          defaultValue={q}
          autoFocus
          placeholder={L("Konu, deneme, kitap, paket, kelime…", "Topic, mock, book, package, word…")}
          className="auth-input min-h-12 flex-1 rounded-xl border border-[color:var(--border)] bg-[color:var(--surface)] px-4 text-base"
        />
        <button type="submit" className="primary-button min-h-12 px-5"><Search size={18} aria-hidden="true" /> {L("Ara", "Search")}</button>
      </form>

      {q.length >= 2 ? (
        <section aria-live="polite" className="mt-8">
          <p className="text-sm font-semibold text-[color:var(--muted)]">
            {L(`“${q}” için ${results.length} sonuç`, `${results.length} ${results.length === 1 ? "result" : "results"} for “${q}”`)}
            {!user ? L(" · Ücretli içeriklerde erişimini görmek için giriş yap.", " · Sign in to see your access to paid content.") : ""}
          </p>
          {results.length ? (
            <ul className="mt-4 space-y-3">
              {results.map((r) => (
                <li key={`${r.kind}-${r.href}-${r.title}`} className="rounded-2xl border border-[color:var(--border)] bg-[color:var(--surface)] p-4 sm:p-5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-bold uppercase tracking-[.12em] text-[color:var(--muted)]">{locale === "en" ? EN[r.kind] ?? r.kind : r.kind}</span>
                    <AccessBadge access={r.access} locale={locale} />
                  </div>
                  <Link href={r.href} className="mt-1.5 block text-lg font-extrabold text-[color:var(--foreground)] hover:text-[color:var(--accent-strong)] hover:underline">
                    {locale === "en" && r.kind === "Sayfa" ? SITE_PAGES_EN[r.href]?.title ?? r.title : r.title}
                  </Link>
                  {r.snippet ? <p className="mt-1 text-sm leading-6 text-[color:var(--muted)]">{locale === "en" && r.kind === "Sayfa" ? SITE_PAGES_EN[r.href]?.snippet ?? r.snippet : r.snippet}</p> : null}
                  {r.access === "denied" && r.unlockHref ? (
                    <p className="mt-3 flex flex-wrap items-center gap-3 text-sm">
                      <span className="text-[color:var(--muted)]">{user ? L("Bu içerik planına ya da satın aldıklarına dahil değil.", "This content is not in your plan or purchases.") : L("Bu içerik üyelere açık.", "This content is open to members.")}</span>
                      <Link href={r.unlockHref} className="font-bold text-[color:var(--accent-strong)] underline-offset-2 hover:underline">{locale === "en" ? EN[r.unlockLabel ?? ""] ?? "Get access" : r.unlockLabel ?? "Erişim al"} →</Link>
                    </p>
                  ) : null}
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-6 rounded-2xl border border-dashed border-[color:var(--border)] p-6 text-center text-[color:var(--muted)]">
              {L("Sonuç bulunamadı. Daha kısa ya da farklı bir kelime dene.", "No results. Try a shorter or different word.")}
            </p>
          )}
        </section>
      ) : (
        <p className="mt-6 text-sm text-[color:var(--muted)]">{L("En az iki harf yaz. Konu anlatımları, denemeler, e-kitaplar, paketler, blog yazıları ve sözlükte arama yapılır.", "Type at least two letters. Lessons, mocks, e-books, packages, blog posts and the dictionary are searched.")}</p>
      )}
    </main>
  );
}
