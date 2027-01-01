import "server-only";
import { db } from "@/server/db";
import { NETFENER_EBOOKS, findNetfenerEbook } from "@/lib/netfener-ebooks";
import { bundlesContainingEbook, findNetfenerBundle } from "@/lib/netfener-bundles";
import { slugsGranting } from "@/lib/netfener-ebook-editions";
import { canReadEbookOnline } from "@/server/services/ebooks.service";

export async function rememberEbook(userId: string, slug: string) {
  if (!findNetfenerEbook(slug)) return;
  await db.userEbookSelection.upsert({ where: { userId_bookSlug: { userId, bookSlug: slug } }, create: { userId, bookSlug: slug }, update: {} });
}

export async function forgetEbook(userId: string, slug: string) {
  await db.userEbookSelection.deleteMany({ where: { userId, bookSlug: slug } });
}

/** Adds every book of a set to the learner's shelf. */
export async function rememberBundle(userId: string, bundleSlug: string) {
  const bundle = findNetfenerBundle(bundleSlug);
  if (!bundle) return 0;
  for (const slug of bundle.books) await rememberEbook(userId, slug);
  return bundle.books.length;
}

export function listSelectedEbooks(userId: string) {
  return db.userEbookSelection.findMany({ where: { userId }, orderBy: { selectedAt: "asc" } });
}

export type ShelfBook = { slug: string; title: string; cover: string; canRead: boolean; owned: boolean };

/**
 * "Kitaplarım" in the menu: the books the learner added, plus any they bought without adding.
 * Each says whether it opens in the reader or still needs buying (it then opens its preview).
 */
export async function myShelf(userId: string): Promise<ShelfBook[]> {
  const [selectedRows, paid] = await Promise.all([
    listSelectedEbooks(userId),
    // One query for every paid book product, instead of one per book.
    db.orderItem.findMany({ where: { order: { userId, status: "PAID" }, product: { category: "BOOK" } }, select: { product: { select: { slug: true } } } }),
  ]);
  const selected = new Set(selectedRows.map((row) => row.bookSlug));
  const paidSlugs = new Set(paid.map((item) => item.product.slug));
  const books = await Promise.all(
    NETFENER_EBOOKS.map(async (book): Promise<ShelfBook | null> => {
      const owned = [...slugsGranting(book.slug, "online"), ...bundlesContainingEbook(book.slug)].some((slug) => paidSlugs.has(slug));
      if (!owned && !selected.has(book.slug)) return null;
      // Not bought: it may still open (a Premium plan's monthly e-books); only these few are checked.
      const canRead = owned || (await canReadEbookOnline(userId, book.slug));
      return { slug: book.slug, title: book.title, cover: book.cover, canRead, owned };
    }),
  );
  return books.filter((b): b is ShelfBook => b !== null);
}

/** Which of these books the learner has added to their shelf. */
export async function addedBookSlugs(userId: string): Promise<string[]> {
  return (await listSelectedEbooks(userId)).map((row) => row.bookSlug);
}
