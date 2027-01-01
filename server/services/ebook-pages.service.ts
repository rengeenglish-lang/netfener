import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { findNetfenerEbook } from "@/lib/netfener-ebooks";

/**
 * Page images for the online reader, rasterised from the PDF on demand.
 *
 * The book file itself never reaches the browser — that separation is what the online
 * edition sells, and why the reader cannot simply hand the PDF to a client-side viewer.
 */
type Mupdf = typeof import("mupdf");

let mupdfPromise: Promise<Mupdf> | undefined;
function loadMupdf(): Promise<Mupdf> {
  // WASM, so it is loaded once per lambda and kept for later pages of the same session.
  mupdfPromise ??= import("mupdf");
  return mupdfPromise;
}

type OpenBook = { document: InstanceType<Mupdf["Document"]>; pageCount: number };
const books = new Map<string, Promise<OpenBook>>();

async function openBook(slug: string): Promise<OpenBook> {
  const existing = books.get(slug);
  if (existing) return existing;
  const opening = (async () => {
    const book = findNetfenerEbook(slug);
    if (!book) throw new Error(`Unknown book: ${slug}`);
    const mupdf = await loadMupdf();
    // Only catalogue filenames are ever read; user input never becomes a filesystem path.
    const bytes = await readFile(path.join(process.cwd(), "content", "ebooks", book.filename));
    const document = mupdf.Document.openDocument(bytes, "application/pdf");
    return { document, pageCount: document.countPages() };
  })();
  books.set(slug, opening);
  opening.catch(() => books.delete(slug));
  return opening;
}

export async function ebookPageCount(slug: string): Promise<number> {
  return (await openBook(slug)).pageCount;
}

/** One page as a JPEG. `page` is 1-based, matching what the reader shows the reader. */
export async function renderEbookPage(slug: string, page: number, scale = 1.5): Promise<Uint8Array> {
  const { document, pageCount } = await openBook(slug);
  if (!Number.isInteger(page) || page < 1 || page > pageCount) throw new Error("Page out of range");
  const mupdf = await loadMupdf();
  const loaded = document.loadPage(page - 1);
  const pixmap = loaded.toPixmap(
    mupdf.Matrix.scale(scale, scale),
    mupdf.ColorSpace.DeviceRGB,
    false,
    true,
  );
  const jpeg = pixmap.asJPEG(62);
  pixmap.destroy();
  loaded.destroy();
  return jpeg;
}

/** A word on a page: its text and its box in thousandths of the page (x, y, width, height). */
export type PageWord = [string, number, number, number, number];

const wordCache = new Map<string, PageWord[]>();
const WORD_CACHE_MAX = 2000;

/**
 * The words on one page with their positions, so the reader can lay a selectable layer over the
 * page image (highlight, underline, look up, save a word). Text only, never the page's drawing.
 */
export async function ebookPageWords(slug: string, page: number): Promise<PageWord[]> {
  const key = `${slug}:${page}`;
  const hit = wordCache.get(key);
  if (hit) return hit;
  const { document, pageCount } = await openBook(slug);
  if (!Number.isInteger(page) || page < 1 || page > pageCount) throw new Error("Page out of range");
  const loaded = document.loadPage(page - 1);
  const [x0, y0, x1, y1] = loaded.getBounds();
  const w = x1 - x0;
  const h = y1 - y0;
  const text = loaded.toStructuredText("preserve-whitespace");
  const words: PageWord[] = [];
  let cur: { t: string; b: [number, number, number, number] } | null = null;
  const flush = () => {
    if (cur && /[\p{L}\p{N}]/u.test(cur.t)) {
      const [a, b, c, d] = cur.b;
      words.push([cur.t, Math.round(((a - x0) / w) * 1000), Math.round(((b - y0) / h) * 1000), Math.round(((c - a) / w) * 1000), Math.round(((d - b) / h) * 1000)]);
    }
    cur = null;
  };
  text.walk({
    beginLine: flush,
    endLine: flush,
    onChar(c: string, _origin: unknown, _font: unknown, _size: number, quad: number[]) {
      if (/\s/.test(c)) return flush();
      const xs = [quad[0], quad[2], quad[4], quad[6]];
      const ys = [quad[1], quad[3], quad[5], quad[7]];
      const box: [number, number, number, number] = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
      if (!cur) cur = { t: c, b: box };
      else {
        cur.t += c;
        cur.b = [Math.min(cur.b[0], box[0]), Math.min(cur.b[1], box[1]), Math.max(cur.b[2], box[2]), Math.max(cur.b[3], box[3])];
      }
    },
  });
  flush();
  text.destroy();
  loaded.destroy();
  if (wordCache.size >= WORD_CACHE_MAX) wordCache.delete(wordCache.keys().next().value as string);
  wordCache.set(key, words);
  return words;
}

/** Pages whose text contains the query (case and Turkish dotted/dotless i ignored), with a snippet. */
export async function searchEbook(slug: string, query: string, limit = 40): Promise<{ page: number; snippet: string }[]> {
  const fold = (s: string) => s.toLocaleLowerCase("tr").normalize("NFD").replace(/\p{M}/gu, "").replace(/ı/g, "i");
  const q = fold(query.trim());
  if (q.length < 2) return [];
  const { pageCount } = await openBook(slug);
  const hits: { page: number; snippet: string }[] = [];
  for (let page = 1; page <= pageCount && hits.length < limit; page++) {
    const line = (await ebookPageWords(slug, page)).map((w) => w[0]).join(" ");
    const at = fold(line).indexOf(q);
    if (at >= 0) hits.push({ page, snippet: line.slice(Math.max(0, at - 50), at + q.length + 70) });
  }
  return hits;
}
