"use client";

import { useState, useTransition, type FormEvent } from "react";
import { Bookmark, Highlighter, NotebookPen, Search, X } from "lucide-react";
import { searchBookAction } from "@/app/actions/book-study";
import { MAX_PAGE_NOTE, type PageStudy } from "@/lib/book-study";
import { MARK_FILL } from "./StudyLayer";

type Tab = "page" | "notes" | "bookmarks" | "search";

/**
 * The reader's study drawer: the note for the page you are on, every mark and note in the book,
 * your bookmarks, and search inside the book. Picking any entry turns to its page.
 */
export function StudyPanel({ slug, page, pages, bookmarks, onGo, onPageNote, onClose }: {
  slug: string;
  page: number;
  pages: Record<number, PageStudy>;
  bookmarks: number[];
  onGo: (page: number) => void;
  onPageNote: (page: number, note: string) => void;
  onClose: () => void;
}) {
  const [tab, setTab] = useState<Tab>("page");
  const [query, setQuery] = useState("");
  const [hits, setHits] = useState<{ page: number; snippet: string }[] | null>(null);
  const [searching, start] = useTransition();
  const noted = Object.entries(pages)
    .map(([p, s]) => ({ page: Number(p), ...s }))
    .filter((p) => p.note || Object.keys(p.marks).length)
    .sort((a, b) => a.page - b.page);
  const tabs: { key: Tab; label: string; icon: typeof Search }[] = [
    { key: "page", label: "Bu sayfa", icon: NotebookPen },
    { key: "notes", label: "Notlarım", icon: Highlighter },
    { key: "bookmarks", label: "Yer imleri", icon: Bookmark },
    { key: "search", label: "Ara", icon: Search },
  ];
  const doSearch = (e: FormEvent) => {
    e.preventDefault();
    start(async () => setHits(await searchBookAction(slug, query)));
  };

  return (
    <aside aria-label="Çalışma paneli" className="fixed bottom-0 right-0 top-[76px] z-30 flex w-full max-w-[380px] flex-col border-l border-white/10 bg-[#1d1a16] text-white shadow-[-18px_0_48px_rgba(0,0,0,.4)]">
      <header className="flex items-center justify-between border-b border-white/10 px-4 py-3">
        <p className="font-extrabold text-[color:var(--gold)]">Çalışma paneli</p>
        <button type="button" onClick={onClose} aria-label="Paneli kapat" className="grid size-8 place-items-center rounded-full bg-white/10 hover:bg-white/20"><X size={16} aria-hidden="true" /></button>
      </header>
      <div role="tablist" className="grid grid-cols-4 gap-1 border-b border-white/10 p-2">
        {tabs.map((t) => (
          <button key={t.key} role="tab" type="button" aria-selected={tab === t.key} onClick={() => setTab(t.key)} className={`flex flex-col items-center gap-1 rounded-lg px-1 py-2 text-[11px] font-bold ${tab === t.key ? "bg-white/15" : "text-white/60 hover:bg-white/10"}`}>
            <t.icon size={16} aria-hidden="true" /> {t.label}
          </button>
        ))}
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto p-4">
        {tab === "page" ? (
          <div>
            <label htmlFor="page-note" className="text-sm font-bold">Sayfa {page} notun</label>
            <textarea
              key={page}
              id="page-note"
              defaultValue={pages[page]?.note ?? ""}
              onChange={(e) => onPageNote(page, e.target.value.slice(0, MAX_PAGE_NOTE))}
              rows={10}
              maxLength={MAX_PAGE_NOTE}
              placeholder="Bu sayfada önemli gördüklerin, sorular, özet…"
              className="mt-2 w-full rounded-xl border border-white/15 bg-white/5 p-3 text-sm text-white placeholder:text-white/35"
            />
            <p className="mt-2 text-xs text-white/50">Notun kendiliğinden kaydedilir. Kelimeleri işaretlemek için üstteki “Çalışma modu”nu aç ve bir kelimeye dokun.</p>
          </div>
        ) : null}

        {tab === "notes" ? (
          noted.length ? (
            <ul className="space-y-3">
              {noted.map((p) => (
                <li key={p.page}>
                  <button type="button" onClick={() => onGo(p.page)} className="w-full rounded-xl border border-white/10 bg-white/5 p-3 text-left hover:bg-white/10">
                    <p className="text-xs font-bold text-[color:var(--gold)]">Sayfa {p.page}</p>
                    {p.note ? <p className="mt-1 line-clamp-3 whitespace-pre-line text-sm">{p.note}</p> : null}
                    {Object.values(p.marks).length ? (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {Object.values(p.marks).slice(0, 14).map((m, i) => (
                          <span key={i} lang="en" title={m.n} className="rounded px-1.5 py-0.5 text-xs font-bold text-slate-900" style={{ background: m.c ? MARK_FILL[m.c].replace(/[\d.]+\)$/, "1)") : "#e2e8f0", textDecoration: m.u ? "underline" : undefined }}>
                            {m.w}{m.n ? " ✎" : ""}
                          </span>
                        ))}
                      </div>
                    ) : null}
                  </button>
                </li>
              ))}
            </ul>
          ) : <p className="text-sm text-white/60">Henüz işaret ya da not yok. “Çalışma modu”nu açıp kelimelere dokunarak başla.</p>
        ) : null}

        {tab === "bookmarks" ? (
          bookmarks.length ? (
            <ul className="grid grid-cols-3 gap-2">
              {bookmarks.map((b) => (
                <li key={b}><button type="button" onClick={() => onGo(b)} className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-white/5 py-3 text-sm font-bold hover:bg-white/10"><Bookmark size={14} aria-hidden="true" /> {b}</button></li>
              ))}
            </ul>
          ) : <p className="text-sm text-white/60">Yer imi yok. Üstteki yer imi düğmesiyle bu sayfayı işaretle.</p>
        ) : null}

        {tab === "search" ? (
          <div>
            <form onSubmit={doSearch} className="flex gap-2">
              <label htmlFor="book-search" className="sr-only">Kitapta ara</label>
              <input id="book-search" value={query} onChange={(e) => setQuery(e.target.value)} minLength={2} placeholder="Kitapta ara…" className="min-w-0 flex-1 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-sm text-white placeholder:text-white/35" />
              <button type="submit" disabled={searching} className="rounded-xl bg-white/15 px-3 text-sm font-bold hover:bg-white/25">{searching ? "…" : "Ara"}</button>
            </form>
            {hits ? (
              hits.length ? (
                <ul className="mt-3 space-y-2">
                  {hits.map((h) => (
                    <li key={h.page}><button type="button" onClick={() => onGo(h.page)} className="w-full rounded-xl border border-white/10 bg-white/5 p-3 text-left hover:bg-white/10"><p className="text-xs font-bold text-[color:var(--gold)]">Sayfa {h.page}</p><p className="mt-1 text-sm text-white/80">…{h.snippet}…</p></button></li>
                  ))}
                </ul>
              ) : <p className="mt-3 text-sm text-white/60">Bulunamadı.</p>
            ) : null}
          </div>
        ) : null}
      </div>
    </aside>
  );
}
