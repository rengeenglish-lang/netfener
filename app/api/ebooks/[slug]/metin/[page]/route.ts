import { getAuthContext } from "@/server/auth/context";
import { canReadEbookOnline } from "@/server/services/ebooks.service";
import { ebookPageWords } from "@/server/services/ebook-pages.service";
import { findNetfenerEbook } from "@/lib/netfener-ebooks";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const privateHeaders = { "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" };

/** The words on one page and where they sit, for the reader's study layer. Same entitlement as the page image. */
export async function GET(_request: Request, { params }: { params: Promise<{ slug: string; page: string }> }) {
  const { slug, page } = await params;
  const book = findNetfenerEbook(slug);
  if (!book) return Response.json({ error: "Kitap bulunamadı." }, { status: 404, headers: privateHeaders });
  const user = await getAuthContext();
  if (!(await canReadEbookOnline(user?.id, book.slug))) return Response.json({ error: "Bu kitabı okumak için satın almanız gerekir." }, { status: user ? 403 : 401, headers: privateHeaders });
  try {
    const words = await ebookPageWords(book.slug, Number(page));
    return Response.json({ words }, { headers: { ...privateHeaders, "Cache-Control": "private, max-age=3600" } });
  } catch {
    return Response.json({ error: "Sayfa bulunamadı." }, { status: 404, headers: privateHeaders });
  }
}
