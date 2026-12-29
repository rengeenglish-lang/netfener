"use client";

import { Fragment, useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { Highlighter, StickyNote, Trash2, X } from "lucide-react";
import { useSavedPractice } from "./useSavedPractice";
import { ListenButton } from "./speech";
import styles from "./daily-practice.module.css";

/**
 * A reading text where every word can be clicked to highlight it in a colour and/or attach a note.
 * Annotations are saved like other İngilizce pratik progress (browser + the student's account),
 * per text, and listed under it. Keyboard: Tab into the text, arrows move between words, Enter opens.
 */

const COLOURS = ["yellow", "green", "blue", "pink"] as const;
type Colour = (typeof COLOURS)[number];
type Annotation = { w: string; c?: Colour; n?: string };
type Annotations = Record<string, Annotation>;

const MAX_ANNOTATIONS = 120;
const MAX_NOTE = 300;

const isAnnotations = (value: unknown): value is Annotations => {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const entries = Object.entries(value as Record<string, unknown>);
  return entries.length <= MAX_ANNOTATIONS && entries.every(([key, item]) => {
    if (!/^\d+\.\d+$/.test(key) || !item || typeof item !== "object") return false;
    const a = item as Annotation;
    return typeof a.w === "string" && (a.c === undefined || COLOURS.includes(a.c)) && (a.n === undefined || (typeof a.n === "string" && a.n.length <= MAX_NOTE)) && (a.c !== undefined || !!a.n);
  });
};

/** Splits a paragraph into words (clickable) and the spaces and punctuation around them. */
function tokenize(paragraph: string) {
  const parts: { text: string; word: boolean }[] = [];
  const pattern = /[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu;
  let last = 0;
  for (const match of paragraph.matchAll(pattern)) {
    if (match.index! > last) parts.push({ text: paragraph.slice(last, match.index), word: false });
    parts.push({ text: match[0], word: true });
    last = match.index! + match[0].length;
  }
  if (last < paragraph.length) parts.push({ text: paragraph.slice(last), word: false });
  return parts;
}

export default function AnnotatedText({ paragraphs, storageKey, locale, className }: { paragraphs: string[]; storageKey: string; locale: string; className?: string }) {
  const tr = locale === "tr";
  const { value: notes, save, ready } = useSavedPractice<Annotations>(storageKey, {}, isAnnotations);
  const [open, setOpen] = useState<{ key: string; word: string; top: number; left: number } | null>(null);
  const [draft, setDraft] = useState("");
  const [focusKey, setFocusKey] = useState<string | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const popover = useRef<HTMLDivElement>(null);
  const tokens = useMemo(() => paragraphs.map(tokenize), [paragraphs]);
  const wordKeys = useMemo(() => tokens.flatMap((parts, p) => { let i = 0; return parts.filter((part) => part.word).map(() => `${p}.${i++}`); }), [tokens]);

  useEffect(() => {
    if (!open) return;
    const close = (event: MouseEvent) => { if (!popover.current?.contains(event.target as Node) && !(event.target as HTMLElement).dataset?.word) setOpen(null); };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [open]);

  function openFor(element: HTMLElement, key: string, word: string) {
    const container = box.current!.getBoundingClientRect();
    const rect = element.getBoundingClientRect();
    const width = Math.min(300, container.width - 16);
    const left = Math.max(8, Math.min(rect.left - container.left, container.width - width - 8));
    setOpen({ key, word, top: rect.bottom - container.top + 6, left });
    setDraft(notes[key]?.n ?? "");
  }

  function update(key: string, word: string, change: Partial<Annotation>) {
    save((previous) => {
      const next = { ...previous };
      const merged: Annotation = { ...(next[key] ?? { w: word }), ...change, w: word };
      if (!merged.c) delete merged.c;
      if (!merged.n?.trim()) delete merged.n; else merged.n = merged.n.trim().slice(0, MAX_NOTE);
      if (!merged.c && !merged.n) delete next[key];
      else if (next[key] || Object.keys(next).length < MAX_ANNOTATIONS) next[key] = merged;
      return next;
    });
  }

  function onKey(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape" && open) {
      const key = open.key;
      setOpen(null);
      box.current?.querySelector<HTMLElement>(`[data-word="${key}"]`)?.focus();
      return;
    }
    const target = event.target as HTMLElement;
    const key = target.dataset?.word;
    if (!key) return;
    const index = wordKeys.indexOf(key);
    const move = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
    if (move) {
      event.preventDefault();
      const nextKey = wordKeys[Math.max(0, Math.min(wordKeys.length - 1, index + move))];
      setFocusKey(nextKey);
      box.current?.querySelector<HTMLElement>(`[data-word="${nextKey}"]`)?.focus();
    }
  }

  const list = Object.entries(notes).sort(([a], [b]) => { const [pa, ia] = a.split(".").map(Number); const [pb, ib] = b.split(".").map(Number); return pa - pb || ia - ib; });
  const current = open ? notes[open.key] : undefined;
  const tabbable = focusKey ?? wordKeys[0];

  return (
    <div ref={box} className={`relative ${className ?? ""}`} onKeyDown={onKey}>
      <p className={styles.annotateHint}><Highlighter size={14} aria-hidden="true" /> {tr ? "Bir kelimeye tıkla: renkle işaretle ya da not ekle." : "Click a word to highlight it or add a note."}</p>
      <div lang="en">
        {tokens.map((parts, p) => {
          let i = 0;
          return (
            <p key={`${p}:${paragraphs[p]}`}>
              {parts.map((part, index) => {
                if (!part.word) return <Fragment key={index}>{part.text}</Fragment>;
                const key = `${p}.${i++}`;
                const a = ready ? notes[key] : undefined;
                return (
                  <span
                    key={index}
                    role="button"
                    tabIndex={key === tabbable ? 0 : -1}
                    data-word={key}
                    aria-label={a?.n ? `${part.text}. ${tr ? "Not" : "Note"}: ${a.n}` : undefined}
                    aria-haspopup="dialog"
                    aria-expanded={open?.key === key}
                    className={`${styles.annotWord} ${a?.c ? styles[`mark_${a.c}`] : ""} ${a?.n ? styles.annotNoted : ""} ${open?.key === key ? styles.annotActive : ""}`}
                    onClick={(event) => { setFocusKey(key); if (open?.key === key) setOpen(null); else openFor(event.currentTarget, key, part.text); }}
                    onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); setFocusKey(key); openFor(event.currentTarget, key, part.text); } }}
                  >{part.text}</span>
                );
              })}
            </p>
          );
        })}
      </div>

      {open ? (
        <div ref={popover} role="dialog" aria-label={tr ? `“${open.word}” için not` : `Note for “${open.word}”`} className={styles.annotPopover} style={{ top: open.top, left: open.left }}>
          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-1.5 font-bold" lang="en">{open.word}<ListenButton compact text={open.word} locale={locale} /></span>
            <button type="button" className={styles.annotIcon} aria-label={tr ? "Kapat" : "Close"} onClick={() => setOpen(null)}><X size={16} /></button>
          </div>
          <div className="mt-2 flex items-center gap-1.5" role="group" aria-label={tr ? "Vurgu rengi" : "Highlight colour"}>
            {COLOURS.map((colour) => (
              <button key={colour} type="button" aria-pressed={current?.c === colour} aria-label={tr ? { yellow: "Sarı", green: "Yeşil", blue: "Mavi", pink: "Pembe" }[colour] : colour}
                className={`${styles.annotSwatch} ${styles[`mark_${colour}`]} ${current?.c === colour ? styles.annotSwatchOn : ""}`}
                onClick={() => update(open.key, open.word, { c: current?.c === colour ? undefined : colour })} />
            ))}
            {current?.c ? <button type="button" className="ml-1 text-xs font-semibold text-[color:var(--muted)] hover:underline" onClick={() => update(open.key, open.word, { c: undefined })}>{tr ? "Vurguyu kaldır" : "Remove highlight"}</button> : null}
          </div>
          <label className="mt-3 block text-xs font-bold text-[color:var(--muted)]" htmlFor={`annot-note-${open.key}`}><StickyNote size={13} className="mr-1 inline" aria-hidden="true" />{tr ? "Not" : "Note"}</label>
          <textarea id={`annot-note-${open.key}`} value={draft} maxLength={MAX_NOTE} rows={3} onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(event) => { if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) { update(open.key, open.word, { n: draft }); setOpen(null); } }}
            placeholder={tr ? "Anlamı, örnek cümle, hatırlatma…" : "Meaning, an example, a reminder…"} className={styles.annotTextarea} />
          <div className="mt-2 flex items-center justify-between gap-2">
            {current?.n ? <button type="button" className="inline-flex items-center gap-1 text-xs font-semibold text-[color:var(--danger)] hover:underline" onClick={() => { update(open.key, open.word, { n: "" }); setDraft(""); }}><Trash2 size={13} aria-hidden="true" />{tr ? "Notu sil" : "Delete note"}</button> : <span />}
            <button type="button" className={styles.primary} disabled={draft.trim() === (current?.n ?? "")} onClick={() => { update(open.key, open.word, { n: draft }); setOpen(null); }}>{tr ? "Notu kaydet" : "Save note"}</button>
          </div>
        </div>
      ) : null}

      {ready && list.length ? (
        <details className={styles.annotList} open>
          <summary>{tr ? `İşaretlerim ve notlarım (${list.length})` : `My highlights and notes (${list.length})`}</summary>
          <ul>
            {list.map(([key, a]) => (
              <li key={key}>
                <button type="button" className="text-left" onClick={() => { const el = box.current?.querySelector<HTMLElement>(`[data-word="${key}"]`); if (el) { el.scrollIntoView({ block: "center", behavior: "smooth" }); openFor(el, key, a.w); } }}>
                  <span className={`${styles.annotChip} ${a.c ? styles[`mark_${a.c}`] : ""}`} lang="en">{a.w}</span>
                  {a.n ? <span className="ml-2 text-sm">{a.n}</span> : null}
                </button>
              </li>
            ))}
          </ul>
          <button type="button" className="mt-2 text-xs font-semibold text-[color:var(--danger)] hover:underline" onClick={() => { if (window.confirm(tr ? "Bu metindeki tüm işaret ve notlar silinsin mi?" : "Delete all highlights and notes in this text?")) { save({}); setOpen(null); } }}>{tr ? "Tümünü temizle" : "Clear all"}</button>
        </details>
      ) : null}
    </div>
  );
}
