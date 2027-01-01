import Link from "next/link";
import { ArrowRight, BookmarkPlus, Eye, Highlighter, Languages, Layers, ShoppingCart, WholeWord } from "lucide-react";
import { t, type Locale } from "@/lib/i18n";

/** The book platform's "how it works" strip: preview, add, buy, study. */
export function BookPlatformSteps({ locale }: { locale: Locale }) {
  const L = (tr: string, en: string) => t(locale, tr, en);
  const steps = [
    { icon: Eye, title: L("Önizle", "Preview"), copy: L("Her kitabın ilk sayfalarını ücretsiz incele.", "Look through every book's first pages for free.") },
    { icon: BookmarkPlus, title: L("Kitaplarıma ekle", "Add to My books"), copy: L("Eklediğin kitaplar menünde Kitaplarım altında durur.", "Books you add sit under My books in your menu.") },
    { icon: ShoppingCart, title: L("Tek tek ya da set", "One by one or a set"), copy: L("Dijital okuma + yazdırmaya hazır PDF, tek fiyat.", "Digital reading + print-ready PDF, one price.") },
    { icon: Highlighter, title: L("Araçlarla çalış", "Study with tools"), copy: L("Altını çiz, not al, kelimeyi defterine kaydet.", "Underline, take notes, save words to your notebook.") },
  ];
  return (
    <ol className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {steps.map((s, i) => (
        <li key={s.title} className="flex items-start gap-3 rounded-2xl border border-[color:var(--border)] bg-[color:var(--surface)] p-4">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[color:var(--accent-soft)] text-[color:var(--accent-strong)]"><s.icon size={19} aria-hidden="true" /></span>
          <span><span className="block text-xs font-bold text-[color:var(--muted)]">{i + 1}</span><span className="block font-black">{s.title}</span><span className="text-sm text-[color:var(--muted)]">{s.copy}</span></span>
        </li>
      ))}
    </ol>
  );
}

/** Selling points for the free tools that go with the books. */
export function BookCompanionTools({ locale }: { locale: Locale }) {
  const L = (tr: string, en: string) => t(locale, tr, en);
  const tools = [
    { icon: Layers, colour: "#7c3aed", href: "/dashboard/kelime-motoru", title: "Kelime Motoru", tag: L("Kitaptaki kelimeler kalıcı olsun", "Make the book's words stick"), points: [L("Seviyene göre kelime setleri ve çevrilen kartlar", "Word sets for your level and flip cards"), L("Her setten sonra alıştırma, oyun ve deyimler", "Exercises, games and idioms after every set"), L("Kitapta kaydettiğin kelimeler tekrar listende", "Words you save in a book land in your review list")] },
    { icon: Languages, colour: "#0d9488", href: "/sozluk", title: "Sözlük", tag: L("Okurken takılma", "Never get stuck while reading"), points: [L("İngilizce–Türkçe anlam ve örnek cümleler", "English–Turkish meanings and example sentences"), L("Akademik ve alan terimleri (Sağlık, Fen, Sosyal)", "Academic and field terms (Health, Science, Social)"), L("Telaffuzu dinle", "Hear the pronunciation")] },
    { icon: WholeWord, colour: "#2563eb", href: "/thesaurus", title: "Thesaurus", tag: L("Şıklardaki eş anlamı yakala", "Catch the synonym in the options"), points: [L("Eş ve zıt anlamlılar, örneklerle", "Synonyms and antonyms, with examples"), L("YDS/YÖKDİL şıklarında çıkan akademik eşler", "The academic pairs that appear in YDS/YÖKDİL options"), L("Yazarken doğru kelimeyi seç", "Pick the right word when you write")] },
  ];
  return (
    <section className="mt-14" aria-labelledby="companion-title">
      <p className="eyebrow">{L("Kitaplarınla birlikte ücretsiz", "Free with your books")}</p>
      <h2 id="companion-title" className="section-title">{L("Kitabı bitirmek değil, öğrendiğini kalıcı yapmak", "Not just finishing the book, but keeping what you learn")}</h2>
      <ul className="mt-6 grid gap-5 lg:grid-cols-3">
        {tools.map((tool) => (
          <li key={tool.title} className="flex flex-col rounded-3xl border-2 bg-[color:var(--surface)] p-6" style={{ borderColor: `${tool.colour}40` }}>
            <div className="flex items-center gap-3">
              <span className="grid size-12 place-items-center rounded-2xl text-white" style={{ background: tool.colour }}><tool.icon size={22} aria-hidden="true" /></span>
              <div><p className="text-xl font-black">{tool.title}</p><p className="text-sm font-bold" style={{ color: tool.colour }}>{tool.tag}</p></div>
              <span className="ml-auto rounded-full bg-emerald-100 px-2.5 py-1 text-[11px] font-black uppercase text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300">{L("Ücretsiz", "Free")}</span>
            </div>
            <ul className="mt-4 flex-1 space-y-2 text-sm">
              {tool.points.map((p) => <li key={p} className="flex gap-2"><span aria-hidden="true" style={{ color: tool.colour }}>✓</span>{p}</li>)}
            </ul>
            <Link href={tool.href} className="mt-5 inline-flex items-center gap-1 text-sm font-black" style={{ color: tool.colour }}>{L("Hemen dene", "Try it now")} <ArrowRight size={15} aria-hidden="true" /></Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
