"use server";

import { z } from "zod";
import { getAuthContext } from "@/server/auth/context";
import { canReadEbookOnline } from "@/server/services/ebooks.service";
import { loadBookStudy, savePageStudy, saveReadingState } from "@/server/services/book-study.service";
import { searchEbook } from "@/server/services/ebook-pages.service";
import { addStudentCard } from "@/server/services/coaching/vocab.service";
import { search } from "@/lib/dictionary";
import { findNetfenerEbook } from "@/lib/netfener-ebooks";

/** The signed-in reader of this book, or null when they may not open it. */
async function reader(slug: string) {
  const user = await getAuthContext();
  if (!user || !findNetfenerEbook(slug) || !(await canReadEbookOnline(user.id, slug))) return null;
  return user;
}

export async function loadBookStudyAction(slug: string) {
  const user = await reader(slug);
  return user ? loadBookStudy(user.id, slug) : null;
}

export async function savePageStudyAction(slug: string, page: number, marks: unknown, note: string | null) {
  const user = await reader(slug);
  if (!user || !Number.isInteger(page) || page < 1 || page > 5000) return { ok: false };
  await savePageStudy(user.id, slug, page, { marks, note: typeof note === "string" ? note : null });
  return { ok: true };
}

export async function saveReadingStateAction(slug: string, state: { lastPage?: number; bookmarks?: number[] }) {
  const user = await reader(slug);
  if (!user) return { ok: false };
  const parsed = z.object({ lastPage: z.number().int().optional(), bookmarks: z.array(z.number().int()).max(200).optional() }).safeParse(state);
  if (!parsed.success) return { ok: false };
  await saveReadingState(user.id, slug, parsed.data);
  return { ok: true };
}

export async function searchBookAction(slug: string, query: string) {
  const user = await reader(slug);
  if (!user) return [];
  return searchEbook(slug, String(query).slice(0, 80));
}

export type WordLookup = { word: string; lemma: string | null; meanings: { pos: string; tr: string; exampleEn: string | null; exampleTr: string | null }[] };

/** Netfener Sözlük meanings for a word tapped in a book. */
export async function lookupWordAction(word: string): Promise<WordLookup> {
  const clean = String(word).replace(/^[^\p{L}]+|[^\p{L}]+$/gu, "").slice(0, 60);
  const result = search(clean);
  return { word: clean, lemma: result.lemma, meanings: result.en.slice(0, 4).map((e) => ({ pos: e.pos, tr: e.tr, exampleEn: e.exampleEn, exampleTr: e.exampleTr })) };
}

/** Saves a word from a book to the learner's word cards (Kelime defterim). */
export async function saveBookWordAction(term: string, meaning: string, example?: string) {
  const user = await getAuthContext();
  if (!user) return { ok: false };
  const parsed = z.object({ term: z.string().trim().min(1).max(80), meaning: z.string().trim().min(1).max(200), example: z.string().trim().max(300).optional() }).safeParse({ term, meaning, example });
  if (!parsed.success) return { ok: false };
  await addStudentCard(user.id, parsed.data);
  return { ok: true };
}
