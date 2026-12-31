import NextAuth from "next-auth";
import { NextResponse } from "next/server";
import { authConfig } from "@/auth.config";
import { apAdminMayOpen } from "@/lib/roles";
import { db } from "@/server/db";

const { auth } = NextAuth(authConfig);

/**
 * Pages anyone may open although they sit under a members-only path: the Sınavlar cards, each
 * exam's overview page and the College Board AP Exams cards (Ekle / Add asks guests to sign up).
 */
const PUBLIC_PAGES = ["/exams", "/ap"];
/** Each exam's overview page (/exams/ielts …): visitors look first, then sign up for the lessons. */
const isPublicPage = (path: string) => PUBLIC_PAGES.includes(path) || /^\/exams\/[a-z0-9-]+\/?$/.test(path);

/** Set on every matched request; read with `requestPath()`. */
const PATH_HEADER = "x-nf-path";

/** Account areas: signing in brings the member back here. */
const ACCOUNT_AREAS = ["/dashboard", "/admin", "/seviye-tespit", "/cocuk", "/ap/sinav"];

/**
 * Defense-in-depth session gate, running before any page/layout code (renamed from middleware.ts — the
 * file convention Next.js 16 deprecated in favor of proxy.ts). Role gating (TEACHER/ADMIN) stays in
 * app/(dashboard)/admin/layout.tsx.
 *
 * Visitors who are not signed in may use only Sözlük and Thesaurus among the tools and services; every
 * study service below sends them to sign up (marketing pages, the shop, Planlar and the blog stay open).
 */
export default auth(async (req) => {
  const path = req.nextUrl.pathname;
  // Level 3 admins run the AP section only. Checked here because client-side navigations do not
  // re-run the admin layout; the role is read fresh, so a change applies at once.
  const userId = req.auth?.user?.id;
  // A first-time password must be changed before anything else (school list import).
  if (userId && (req.auth as { mustChange?: boolean } | null)?.mustChange) return NextResponse.redirect(new URL("/hesap/ilk-sifre", req.url));
  if (userId && path.startsWith("/admin") && !apAdminMayOpen(path)) {
    const user = await db.user.findUnique({ where: { id: userId }, select: { role: true } });
    if (user?.role === "AP_ADMIN") return NextResponse.redirect(new URL("/admin/ap", req.url));
  }
  if (req.auth || isPublicPage(path)) {
    // Lets layouts see the page being opened (the admin layout keeps Level 3 admins inside AP).
    const headers = new Headers(req.headers);
    headers.set(PATH_HEADER, path);
    return NextResponse.next({ request: { headers } });
  }
  const next = path + req.nextUrl.search;
  const account = ACCOUNT_AREAS.some((p) => path === p || path.startsWith(`${p}/`));
  const url = new URL(account ? "/sign-in" : "/register", req.url);
  url.searchParams.set("next", next);
  return NextResponse.redirect(url);
});

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/admin/:path*",
    "/seviye-tespit/:path*",
    "/cocuk/:path*",
    // Study services: members only.
    "/konu-anlatim/:path*",
    "/denemeler/:path*",
    "/exams/:path*",
    "/esol/:path*",
    "/cambridge/:path*",
    "/ielts/:path*",
    "/toefl/:path*",
    "/grammar/:path*",
    "/ingilizce-pratik/:path*",
    "/kaynaklar/ucretsiz/:path*",
    "/tools",
    "/tools/score-calculator/:path*",
    "/tools/guidance/:path*",
    "/tools/exam-calendar/:path*",
    "/tools/free-resources/:path*",
    // AP practice mocks (the catalog, the exam screen, materials).
    "/ap/:path*",
  ],
};
