"use client";

import { useEffect, useLayoutEffect, useRef, useState, useTransition } from "react";
import { BookmarkPlus, Check, Eraser, Search, Underline, Volume2, X } from "lucide-react";
import { lookupWordAction, saveBookWordAction, type WordLookup } from "@/app/actions/book-study";
import { MAX_WORD_NOTE, type MarkColour, type PageStudy, type WordMark } from "@/lib/book-study";

type PageWord = [string, number, number, number, number];

/** Words of a page, fetched once per page and shared by every sheet that shows it. */
const wordRequests = new Map<string, Promise<PageWord[]>>();
function pageWords(slug: string, page: number) {
  const key = `${slug}:${page}`;
  let req = wordRequests.get(key);
  if (!req) {
    req = fetch(`/api/ebooks/${slug}/metin/${page}`, { credentials: "same-origin" })
      .then((r) => (r.ok ? r.json() : { words: [] }))
      .then((d: { words?: PageWord[] }) => d.words ?? [])
      .catch(() => []);
    wordRequests.set(key, req);
  }
  return req;
}

export const MARK_FILL: Record<MarkColour, string> = {
  y: "rgba(250, 204, 21, .45)",
  g: "rgba(74, 222, 128, .42)",
  b: "rgba(56, 189, 248, .40)",
  p: "rgba(244, 114, 182, .42)",
};
const COLOUR_NAMES: Record<MarkColour, string> = { y: "Sarı", g: "Yeşil", b: "Mavi", p: "Pembe" };

/**
 * A transparent layer over one page image: every word can be tapped to highlight it, underline
 * it, look it up in Netfener Sözlük, hear it, save it to the word cards or write a note on it.
 * Marks are drawn from `study`; with `active` off only the marks show and taps pass through.
 */
export function StudyLayer({ slug, page, study, active, onMark }: {
  slug: string;
  page: number;
  study: PageStudy | undefined;
  active: boolean;
  onMark: (index: number, mark: WordMark | null) => void;
}) {
  const [words, setWords] = useState<PageWord[] | null>(null);
  const [open, setOpen] = useState<{ index: number; rect: DOMRect } | null>(null);
  const marks = study?.marks ?? {};
  const needWords = active || Object.keys(marks).length > 0;

  useEffect(() => {
    if (!needWords) return;
    let live = true;
    pageWords(slug, page).then((w) => live && setWords(w));
    return () => {
      live = false;
    };
  }, [slug, page, needWords]);

  if (!words) return null;
  return (
    <div className={`absolute inset-0 ${active ? "" : "pointer-events-none"}`}>
      {words.map(([text, x, y, w, h], index) => {
        const mark = marks[index];
        if (!active && !mark) return null;
        return (
          <button
            key={index}
            type="button"
            tabIndex={active ? 0 : -1}
            aria-label={text}
            onClick={(e) => setOpen({ index, rect: e.currentTarget.getBoundingClientRect() })}
            className={`absolute rounded-[2px] ${active ? "cursor-pointer hover:outline hover:outline-2 hover:outline-sky-500/60" : ""} ${open?.index === index ? "outline outline-2 outline-sky-500" : ""}`}
            style={{
              left: `${x / 10}%`,
              top: `${y / 10}%`,
              width: `${w / 10}%`,
              height: `${h / 10}%`,
              background: mark?.c ? MARK_FILL[mark.c] : "transparent",
              boxShadow: mark?.u ? "inset 0 -2px 0 rgba(220, 38, 38, .9)" : undefined,
            }}
          >
            {mark?.n ? <span aria-hidden="true" className="absolute -right-1 -top-1 size-2 rounded-full bg-orange-500 ring-1 ring-white" /> : null}
          </button>
        );
      })}
      {open ? (
        <WordPopover
          word={words[open.index]?.[0] ?? ""}
          rect={open.rect}
          mark={marks[open.index]}
          onChange={(m) => onMark(open.index, m)}
          onClose={() => setOpen(null)}
        />
      ) : null}
    </div>
  );
}

const clean = (w: string) => w.replace(/^[^\p{L}]+|[^\p{L}]+$/gu, "");

function WordPopover({ word, rect, mark, onChange, onClose }: { word: string; rect: DOMRect; mark: WordMark | undefined; onChange: (m: WordMark | null) => void; onClose: () => void }) {
  const box = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState({ left: rect.left, top: rect.bottom + 8 });
  const [lookup, setLookup] = useState<WordLookup | null>(null);
  const [looking, startLookup] = useTransition();
  const [note, setNote] = useState(mark?.n ?? "");
  const [saved, setSaved] = useState<string | null>(null);
  const [saving, startSave] = useTransition();
  const term = clean(word);
  const base: WordMark = { w: term || word, ...(mark ?? {}) };

  // Keep the box on screen: below the word when there is room, above it otherwise.
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const { width, height } = el.getBoundingClientRect();
    const left = Math.max(8, Math.min(rect.left, window.innerWidth - width - 8));
    const below = rect.bottom + 8;
    const top = below + height > window.innerHeight - 8 ? Math.max(8, rect.top - height - 8) : below;
    setPos({ left, top });
  }, [rect, lookup]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const set = (patch: Partial<WordMark>) => {
    const next: WordMark = { ...base, ...patch };
    if (!next.c) delete next.c;
    if (!next.u) delete next.u;
    if (!next.n) delete next.n;
    onChange(next.c || next.u || next.n ? next : null);
  };
  const speak = () => {
    try {
      const u = new SpeechSynthesisUtterance(term);
      u.lang = "en-US";
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(u);
    } catch {
      /* no speech in this browser */
    }
  };
  const meaning = lookup?.meanings[0]?.tr ?? "";

  return (
    <>
      <div className="fixed inset-0 z-40" onClick={onClose} aria-hidden="true" />
      <div ref={box} role="dialog" aria-label={`“${term}” için araçlar`} className="fixed z-50 w-[300px] max-w-[calc(100vw-16px)] rounded-2xl border border-black/10 bg-white p-3 text-slate-900 shadow-[0_18px_48px_rgba(0,0,0,.35)]" style={pos}>
        <div className="flex items-center gap-2">
          <p lang="en" className="min-w-0 flex-1 truncate text-lg font-black">{term || word}</p>
          <button type="button" onClick={speak} aria-label="Dinle" className="grid size-8 place-items-center rounded-full bg-slate-100 hover:bg-slate-200"><Volume2 size={16} aria-hidden="true" /></button>
          <button type="button" onClick={onClose} aria-label="Kapat" className="grid size-8 place-items-center rounded-full bg-slate-100 hover:bg-slate-200"><X size={16} aria-hidden="true" /></button>
        </div>

        <div className="mt-3 flex items-center gap-1.5" role="group" aria-label="İşaretle">
          {(Object.keys(MARK_FILL) as MarkColour[]).map((c) => (
            <button key={c} type="button" onClick={() => set({ c: base.c === c ? undefined : c })} aria-pressed={base.c === c} aria-label={`${COLOUR_NAMES[c]} ile vurgula`} className={`grid size-8 place-items-center rounded-full ring-offset-2 ${base.c === c ? "ring-2 ring-slate-900" : ""}`} style={{ background: MARK_FILL[c].replace(/[\d.]+\)$/, "1)") }}>
              {base.c === c ? <Check size={14} aria-hidden="true" /> : null}
            </button>
          ))}
          <button type="button" onClick={() => set({ u: base.u ? undefined : true })} aria-pressed={Boolean(base.u)} aria-label="Altını çiz" className={`grid size-8 place-items-center rounded-full ${base.u ? "bg-red-600 text-white" : "bg-slate-100 text-red-600"}`}><Underline size={15} aria-hidden="true" /></button>
          <button type="button" onClick={() => { setNote(""); onChange(null); }} aria-label="İşaretleri temizle" className="ml-auto grid size-8 place-items-center rounded-full bg-slate-100 text-slate-600"><Eraser size={15} aria-hidden="true" /></button>
        </div>

        <div className="mt-3 rounded-xl bg-slate-50 p-2.5">
          {lookup ? (
            lookup.meanings.length ? (
              <ul className="space-y-1.5 text-sm">
                {lookup.meanings.map((m, i) => (
                  <li key={i}><span className="text-xs font-bold text-slate-500">{m.pos}</span> <b>{m.tr}</b>{m.exampleEn && i === 0 ? <span lang="en" className="mt-0.5 block text-xs italic text-slate-500">{m.exampleEn}</span> : null}</li>
                ))}
              </ul>
            ) : <p className="text-sm text-slate-500">Sözlükte bulunamadı.</p>
          ) : (
            <button type="button" disabled={looking || !term} onClick={() => startLookup(async () => setLookup(await lookupWordAction(term)))} className="flex w-full items-center gap-2 text-sm font-bold text-teal-700">
              <Search size={15} aria-hidden="true" /> {looking ? "Aranıyor…" : "Sözlükte bak"}
            </button>
          )}
        </div>

        <button
          type="button"
          disabled={saving || !term}
          onClick={() => startSave(async () => {
            const res = await saveBookWordAction(lookup?.lemma ?? term, meaning || note || "—", lookup?.meanings[0]?.exampleEn ?? undefined);
            setSaved(res.ok ? "Kelime defterine kaydedildi" : "Kaydedilemedi");
          })}
          className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 px-3 py-2 text-sm font-bold text-white hover:bg-violet-700 disabled:opacity-60"
        >
          <BookmarkPlus size={16} aria-hidden="true" /> {saved ?? (saving ? "Kaydediliyor…" : "Kelime defterime kaydet")}
        </button>
        {!lookup && !saved ? <p className="mt-1 text-[11px] text-slate-500">Önce “Sözlükte bak” dersen anlamı da kaydedilir.</p> : null}

        <label className="mt-3 block text-xs font-bold text-slate-600" htmlFor="word-note">Not</label>
        <textarea id="word-note" value={note} onChange={(e) => setNote(e.target.value.slice(0, MAX_WORD_NOTE))} onBlur={() => note !== (mark?.n ?? "") && set({ n: note.trim() || undefined })} rows={2} placeholder="Bu kelime için notun…" className="mt-1 w-full resize-none rounded-xl border border-slate-200 px-2.5 py-2 text-sm" />
      </div>
    </>
  );
}
