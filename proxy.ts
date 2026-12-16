import NextAuth from "next-auth";
import { NextResponse } from "next/server";
import { authConfig } from "@/auth.config";

const { auth } = NextAuth(authConfig);

/**
 * Pages anyone may open although they sit under a members-only path: the Sınavlar cards and the
 * College Board AP Exams cards (Ekle / Add asks guests to sign up).
 */
const PUBLIC_PAGES = ["/exams", "/ap"];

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
export default auth((req) => {
  const path = req.nextUrl.pathname;
  if (req.auth || PUBLIC_PAGES.includes(path)) return;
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
