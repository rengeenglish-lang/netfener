"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { loadBookStudyAction, savePageStudyAction, saveReadingStateAction } from "@/app/actions/book-study";
import type { PageStudy, WordMark } from "@/lib/book-study";

type Study = { pages: Record<number, PageStudy>; lastPage: number; bookmarks: number[] };

/**
 * The learner's marks in one book: loaded once when the reader opens, changed locally at once,
 * and saved to the account a moment after the last change on each page.
 */
export function useBookStudy(slug: string, onLoad?: (study: Study) => void) {
  const [study, setStudy] = useState<Study | null>(null);
  const loaded = useRef(onLoad);
  useEffect(() => {
    loaded.current = onLoad;
  });
  const timers = useRef(new Map<number, ReturnType<typeof setTimeout>>());
  const latest = useRef<Study | null>(null);

  useEffect(() => {
    let live = true;
    loadBookStudyAction(slug).then((s) => {
      if (!live) return;
      const value = s ?? { pages: {}, lastPage: 0, bookmarks: [] };
      latest.current = value;
      setStudy(value);
      loaded.current?.(value);
    }, () => live && setStudy({ pages: {}, lastPage: 0, bookmarks: [] }));
    return () => {
      live = false;
    };
  }, [slug]);

  const schedule = useCallback((page: number) => {
    const old = timers.current.get(page);
    if (old) clearTimeout(old);
    timers.current.set(page, setTimeout(() => {
      timers.current.delete(page);
      const p = latest.current?.pages[page] ?? { marks: {}, note: null };
      void savePageStudyAction(slug, page, p.marks, p.note);
    }, 700));
  }, [slug]);

  const update = useCallback((fn: (s: Study) => Study) => {
    setStudy((cur) => {
      if (!cur) return cur;
      const next = fn(cur);
      latest.current = next;
      return next;
    });
  }, []);

  const setMark = useCallback((page: number, index: number, mark: WordMark | null) => {
    update((s) => {
      const p = s.pages[page] ?? { marks: {}, note: null };
      const marks = { ...p.marks };
      if (mark && (mark.c || mark.u || mark.n)) marks[index] = mark;
      else delete marks[index];
      return { ...s, pages: { ...s.pages, [page]: { ...p, marks } } };
    });
    schedule(page);
  }, [schedule, update]);

  const setPageNote = useCallback((page: number, note: string) => {
    update((s) => {
      const p = s.pages[page] ?? { marks: {}, note: null };
      return { ...s, pages: { ...s.pages, [page]: { ...p, note: note || null } } };
    });
    schedule(page);
  }, [schedule, update]);

  const toggleBookmark = useCallback((page: number) => {
    update((s) => {
      const bookmarks = s.bookmarks.includes(page) ? s.bookmarks.filter((b) => b !== page) : [...s.bookmarks, page].sort((a, b) => a - b);
      void saveReadingStateAction(slug, { bookmarks });
      return { ...s, bookmarks };
    });
  }, [slug, update]);

  const rememberPage = useCallback((page: number) => {
    void saveReadingStateAction(slug, { lastPage: page });
  }, [slug]);

  // Send anything still waiting when the reader closes.
  useEffect(() => {
    const pending = timers.current;
    return () => {
      for (const [page, timer] of pending) {
        clearTimeout(timer);
        const p = latest.current?.pages[page] ?? { marks: {}, note: null };
        void savePageStudyAction(slug, page, p.marks, p.note);
      }
    };
  }, [slug]);

  return { study, setMark, setPageNote, toggleBookmark, rememberPage };
}
