import { EbookShowcase } from "./EbookShowcase";
import { NETFENER_EBOOKS, type NetfenerEbook } from "@/lib/netfener-ebooks";
import { EXAM_META } from "@/lib/exam-types";
import { displayFont } from "@/lib/display-font";

import { EbookPurchase } from "@/components/resources/EbookPurchase";
import type { EbookOffer } from "@/server/services/ebooks.service";

/** A book written for one exam takes that exam's colour; the rest take turns through these. */
const SINGLE_EXAM: Record<string, keyof typeof EXAM_META> = {
  yds: "YDS",
  "yokdil-saglik-bilimleri": "YOKDIL_SAGLIK",
  "yokdil-fen-bilimleri": "YOKDIL_FEN",
  "yokdil-sosyal-bilimler": "YOKDIL_SOSYAL",
  ielts: "IELTS",
  toefl: "TOEFL",
};
const ROTATION: (keyof typeof EXAM_META)[] = ["TOEFL", "IELTS", "PTE", "ESOL", "YOKDIL_FEN", "YOKDIL_SOSYAL"];

/** The faded word behind each book: what the book works on. */
function ghostWord(book: NetfenerEbook) {
  const s = book.slug;
  if (s.startsWith("cumlenin")) return "Gramer";
  if (s.startsWith("kelimenin")) return "Kelime";
  if (s.startsWith("phrasal")) return "Phrasal";
  if (s.startsWith("paragraf")) return "Paragraf";
  if (s.startsWith("prepositions")) return "Edatlar";
  if (s.includes("deneme")) return "Deneme";
  if (s.startsWith("yokdil")) return "YÖKDİL";
  return book.title.split(" ")[0];
}

export function NetfenerEbooks({ books = NETFENER_EBOOKS, signedIn, offers }: {
  books?: readonly NetfenerEbook[];
  signedIn: boolean;
  offers: Record<string, EbookOffer>;
}) {
  if (!books.length) return null;
  let turn = 0;
  return (
    <section className="mt-10" aria-labelledby="netfener-ebooks-heading">
      <h2 id="netfener-ebooks-heading" className={`${displayFont.className} text-[clamp(28px,3.2vw,40px)] uppercase leading-none tracking-tight text-[color:var(--foreground)]`}>Netfener çalışma kitapları</h2>
      <p className="mt-3 text-sm leading-6 text-[color:var(--muted)]">10 sayfalık önizlemeyi giriş yapmadan inceleyin. Tam PDF, giriş yaptıktan ve ilgili kitabı satın aldıktan sonra indirilebilir.</p>
      <ul className="mt-4 grid gap-x-6 gap-y-8 md:grid-cols-2">
        {books.map((book) => {
          const exams = book.exams as readonly string[];
          const code = exams.length === 1 && SINGLE_EXAM[exams[0]] ? SINGLE_EXAM[exams[0]] : ROTATION[turn++ % ROTATION.length];
          const meta = EXAM_META[code];
          return (
            <li key={book.slug} className="flex flex-col rounded-[28px] border border-[color:var(--border)] bg-[color:var(--surface)] p-2.5 shadow-[0_14px_40px_rgb(15_23_42/.07)] transition duration-300 hover:shadow-[0_26px_60px_rgb(15_23_42/.13)]">
              <EbookShowcase book={book} variant="card" from={meta.from} to={meta.to} ghost={ghostWord(book)} />
              <div className="flex flex-1 flex-col items-start px-3 pb-3 pt-5">
                <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider" style={{ color: meta.solid }}>
                  <span className="size-2 rounded-full" style={{ background: meta.solid }} aria-hidden="true" /> PDF · {book.pages} sayfa
                </p>
                <h3 className="mt-2 text-xl font-extrabold leading-tight text-[color:var(--foreground)] sm:text-2xl">{book.title}</h3>
                <p className="mt-1 text-sm font-semibold text-[color:var(--muted)]">{book.subtitle}</p>
                <p className="mt-3 line-clamp-3 text-sm leading-6 text-[color:var(--muted)]">{book.description}</p>
                <div className="mt-auto w-full pt-5">
                  <EbookPurchase book={book} signedIn={signedIn} offer={offers[book.slug]} />
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
