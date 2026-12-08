import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { ReactNode } from "react";

/** A big clickable card used on hub pages (ESOL levels, deneme exams): badge, title, meta line, short copy. */
export function ChoiceCard({ href, colour, badge, title, meta, copy, cta, muted = false, action }: { href: string; colour: string; badge: ReactNode; title: string; meta: string; copy?: string; cta: string; muted?: boolean; /** A button (e.g. Ekle); the card is then not one big link and `cta` becomes a small link. */ action?: ReactNode }) {
  if (action) {
    return (
      <article className={`flex flex-col rounded-3xl border-2 bg-[color:var(--surface)] p-6 ${muted ? "opacity-70" : ""}`} style={{ borderColor: `${colour}55` }}>
        <span className="flex h-14 w-14 items-center justify-center rounded-2xl text-3xl font-black" style={{ background: `${colour}22`, color: colour }} aria-hidden="true">{badge}</span>
        <h2 className="mt-4 text-xl font-black text-[color:var(--foreground)]">{title}</h2>
        <p className="mt-1 text-sm font-bold" style={{ color: colour }}>{meta}</p>
        {copy ? <p className="mt-3 flex-1 text-sm leading-6 text-[color:var(--muted)]">{copy}</p> : <span className="flex-1" />}
        <div className="mt-5 flex flex-wrap items-center gap-3">
          {action}
          <Link href={href} className="inline-flex items-center gap-1 text-sm font-black underline-offset-4 hover:underline" style={{ color: colour }}>{cta} <ArrowRight size={15} aria-hidden="true" /></Link>
        </div>
      </article>
    );
  }
  return (
    <Link
      href={href}
      className={`group flex flex-col rounded-3xl border-2 bg-[color:var(--surface)] p-6 transition hover:-translate-y-1 hover:shadow-[var(--shadow-md)] ${muted ? "opacity-70" : ""}`}
      style={{ borderColor: `${colour}55` }}
    >
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl text-3xl font-black" style={{ background: `${colour}22`, color: colour }} aria-hidden="true">{badge}</span>
      <h2 className="mt-4 text-xl font-black text-[color:var(--foreground)]">{title}</h2>
      <p className="mt-1 text-sm font-bold" style={{ color: colour }}>{meta}</p>
      {copy ? <p className="mt-3 flex-1 text-sm leading-6 text-[color:var(--muted)]">{copy}</p> : <span className="flex-1" />}
      <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-black" style={{ color: colour }}>
        {cta} <ArrowRight size={16} className="transition group-hover:translate-x-1" aria-hidden="true" />
      </span>
    </Link>
  );
}
