"use client";

import { useEffect, useRef, useState } from "react";
import { queuePracticeSave } from "./practiceSync";

export type PracticeProgress = { read: boolean; answers: number[]; speaking: number[] };
export const emptyProgress: PracticeProgress = { read: false, answers: [], speaking: [] };

export function isPracticeProgress(value: unknown): value is PracticeProgress {
  if (!value || typeof value !== "object") return false;
  const item = value as Partial<PracticeProgress>;
  return typeof item.read === "boolean" && Array.isArray(item.answers) && item.answers.length <= 10 && item.answers.every(x => Number.isInteger(x) && x >= 0 && x < 4) && Array.isArray(item.speaking) && item.speaking.length <= 5 && item.speaking.every(x => Number.isInteger(x) && x >= 0 && x < 5);
}

/** Browser storage is versioned and scoped to the authenticated account, and mirrored to the account (see practiceSync). */
export function useSavedPractice<T>(key: string, initial: T, validate: (value: unknown) => value is T) {
  const initialValue = useRef(initial);
  const validator = useRef(validate);
  const [value, setValue] = useState(initial);
  const current = useRef(initial);
  const [ready, setReady] = useState(false);
  const [storageError, setStorageError] = useState(false);
  useEffect(() => {
    // Restore browser storage after hydration; keep the first render identical on server and client.
    const frame = requestAnimationFrame(() => {
      let restored = initialValue.current;
      try {
        const raw = localStorage.getItem(key);
        if (raw) {
          const parsed: unknown = JSON.parse(raw);
          if (validator.current(parsed)) restored = parsed;
        }
      } catch { setStorageError(true); }
      current.current = restored;
      setValue(restored);
      setReady(true);
    });
    return () => cancelAnimationFrame(frame);
  }, [key]);
  function save(next: T | ((previous: T) => T)) {
    if (!ready) return;
    const result = typeof next === "function" ? (next as (previous: T) => T)(current.current) : next;
    current.current = result;
    setValue(result);
    try { localStorage.setItem(key, JSON.stringify(result)); }
    catch { setStorageError(true); }
    // Signed-in students: mirror the save to their account (batched, never blocks practice).
    queuePracticeSave(key, result);
  }
  return { value, save, ready, storageError };
}
