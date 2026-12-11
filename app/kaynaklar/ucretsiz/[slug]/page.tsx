import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getAuthContext } from "@/server/auth/context";
import type { Metadata } from "next";
import { getFreeWordList, posLabel } from "@/lib/free-word-lists";
import { PrintButton } from "@/components/orders/PrintButton";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const list = getFreeWordList((await params).slug);
  if (!list) return { title: L("Kaynak bulunamadı", "Resource not found") };
  return { title: L(`${list.title} — Ücretsiz Kelime Listesi`, `${list.title} — Free Word List`), description: list.description, alternates: { canonical: `/kaynaklar/ucretsiz/${list.slug}` }, robots: { index: false } };
}

const sectionId = (i: number) => `bolum-${i + 1}`;

export default async function FreeWordListPage({ params }: Props) {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const { slug } = await params;
  // Free, but only with an account.
  if (!(await getAuthContext())) redirect(`/sign-in?next=${encodeURIComponent(`/kaynaklar/ucretsiz/${slug}`)}`);
  const list = getFreeWordList(slug);
  if (!list) notFound();
  const total = list.sections.reduce((sum, s) => sum + s.entries.length, 0);

  return (
    <main className="inner-page mx-auto w-full max-w-[1100px] px-4 py-12 sm:px-6">
      <Link className="ghost-button mb-5 print:hidden" href="/tools/free-resources">{L("← Ücretsiz kaynaklar", "← Free resources")}</Link>
      <section className="panel">
        <p className="eyebrow">{L("Ücretsiz kaynak", "Free resource")} · {list.exam}</p>
        <h1 className="page-title mt-3">{list.title}</h1>
        <p className="page-copy mt-3">{list.description}</p>
        {list.intro.map((p) => (
          <p key={p.slice(0, 24)} className="mt-3 leading-7 text-[color:var(--foreground)]">{p}</p>
        ))}
        <div className="mt-5 flex flex-wrap items-center gap-3 print:hidden">
          <PrintButton />
          <span className="text-sm font-semibold text-[color:var(--muted)]">{L(`${total} kelime · ${list.sections.length} bölüm`, `${total} words · ${list.sections.length} sections`)}</span>
        </div>
        <nav aria-label={L("Bölümler", "Sections")} className="mt-5 flex flex-wrap gap-2 print:hidden">
          {list.sections.map((s, i) => (
            <a key={s.title} href={`#${sectionId(i)}`} className="rounded-full border border-[color:var(--border)] px-3 py-1 text-sm font-bold text-[color:var(--accent)] hover:border-[color:var(--accent)]">
              {s.title} ({s.entries.length})
            </a>
          ))}
        </nav>
      </section>

      {list.sections.map((section, i) => (
        <section key={section.title} id={sectionId(i)} className="mt-8 scroll-mt-24">
          <h2 className="text-2xl font-extrabold text-[color:var(--foreground)]">{section.title}</h2>
          {section.note ? <p className="mt-1 text-sm text-[color:var(--muted)]">{section.note}</p> : null}
          <ol className="mt-4 grid gap-3 sm:grid-cols-2">
            {section.entries.map((e) => (
              <li key={`${e.word}-${e.pos}`} className="break-inside-avoid rounded-lg border border-[color:var(--border)] bg-[color:var(--surface)] px-4 py-3">
                <p>
                  <mark className="key-term">{e.word}</mark>{" "}
                  <span className="text-xs font-bold uppercase tracking-wide text-[color:var(--muted)]">{posLabel(e.pos)}</span>
                </p>
                <p className="mt-1 font-semibold text-[color:var(--foreground)]">{e.tr}</p>
                {e.en ? (
                  <p className="mt-1 text-sm leading-6 text-[color:var(--muted)]">
                    <span className="italic">{e.en}</span>
                    {e.trEx ? <> — {e.trEx}</> : null}
                  </p>
                ) : null}
              </li>
            ))}
          </ol>
        </section>
      ))}

      <section className="panel mt-10 text-center print:hidden">
        <h2 className="text-xl font-bold">{L("Kelimeleri konu anlatımıyla pekiştirin", "Reinforce the words with the lessons")}</h2>
        <p className="my-3 text-sm text-[color:var(--muted)]">{L("Konu anlatımlarında bu kelimeler örnek sorular ve açıklamalarla birlikte işlenir.", "In the lessons these words are covered with example questions and explanations.")}</p>
        <Link className="primary-button" href={list.slug.startsWith("yds") ? "/exams/yds/konular?beceri=kelime" : "/exams/yokdil-saglik-bilimleri/konular"}>{L("Konu anlatımına git", "Go to the lessons")}</Link>
      </section>
    </main>
  );
}
