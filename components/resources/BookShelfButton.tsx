"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { BookmarkCheck, BookmarkPlus, Layers } from "lucide-react";
import { addBundleToShelfAction, setBookAddedAction } from "@/app/actions/ebook-library";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { t } from "@/lib/i18n";

/** "Kitaplarıma ekle": puts the book under Kitaplarım in the menu (buying is separate). */
export function BookShelfButton({ slug, title, added: initial }: { slug: string; title: string; added: boolean }) {
  const locale = useLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const router = useRouter();
  const [added, setAdded] = useState(initial);
  const [pending, start] = useTransition();
  return (
    <button
      type="button"
      disabled={pending}
      aria-pressed={added}
      aria-label={added ? L(`${title}: Kitaplarımdan çıkar`, `${title}: remove from My books`) : L(`${title}: Kitaplarıma ekle`, `${title}: add to My books`)}
      onClick={() =>
        start(async () => {
          const r = await setBookAddedAction(slug, !added);
          if (r.status === "signIn") router.push(`/register?next=${encodeURIComponent("/kaynaklar/e-kitaplar")}`);
          else if (r.status === "ok") {
            setAdded(!added);
            router.refresh();
          }
        })
      }
      className={`inline-flex items-center gap-1.5 rounded-full border-2 px-4 py-2 text-sm font-black transition disabled:opacity-60 ${added ? "border-[color:var(--accent)] bg-[color:var(--accent-soft)] text-[color:var(--accent-strong)]" : "border-[color:var(--border)] hover:border-[color:var(--accent)]"}`}
    >
      {added ? <BookmarkCheck size={16} aria-hidden="true" /> : <BookmarkPlus size={16} aria-hidden="true" />}
      {added ? L("Kitaplarımda", "In My books") : L("Kitaplarıma ekle", "Add to My books")}
    </button>
  );
}

/** "Seti ekle": every book of the set goes under Kitaplarım. */
export function BundleShelfButton({ slug, count }: { slug: string; count: number }) {
  const locale = useLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const router = useRouter();
  const [done, setDone] = useState(false);
  const [pending, start] = useTransition();
  return (
    <button
      type="button"
      disabled={pending || done}
      onClick={() =>
        start(async () => {
          const r = await addBundleToShelfAction(slug);
          if (r.status === "signIn") router.push(`/register?next=${encodeURIComponent("/kaynaklar/e-kitaplar")}`);
          else if (r.status === "ok") {
            setDone(true);
            router.refresh();
          }
        })
      }
      className="inline-flex items-center gap-1.5 rounded-full border-2 border-[color:var(--border)] px-4 py-2 text-sm font-black hover:border-[color:var(--accent)] disabled:opacity-70"
    >
      <Layers size={16} aria-hidden="true" />
      {done ? L(`${count} kitap Kitaplarımda`, `${count} books in My books`) : L(`Seti Kitaplarıma ekle (${count})`, `Add the set to My books (${count})`)}
    </button>
  );
}
