import NextAuth from "next-auth";
import { NextResponse } from "next/server";
import { authConfig } from "@/auth.config";
import { db } from "@/server/db";
import { CAMBRIDGE_HOME, cambridgeRequestAllowed } from "@/lib/exam-access-scope";

const { auth } = NextAuth(authConfig);

export default auth(async (req) => {
  const path = req.nextUrl.pathname;
  const protectedPath = /^\/(dashboard|admin|seviye-tespit)(\/|$)/.test(path);
  if (!req.auth && protectedPath) {
    const url = new URL("/sign-in", req.url);
    url.searchParams.set("next", path + req.nextUrl.search);
    return NextResponse.redirect(url);
  }
  if (!req.auth?.user?.id) return;
  // Read current account scope, not a client input or potentially stale JWT claim.
  const user = await db.user.findUnique({ where: { id: req.auth.user.id }, select: { isActive: true, examAccessScope: true } });
  if (!user?.isActive && !path.startsWith("/api/auth/") && path !== "/sign-in") {
    return new NextResponse("Account unavailable", { status: 403 });
  }
  if (user?.examAccessScope !== "CAMBRIDGE_ONLY") return;
  if (cambridgeRequestAllowed(path, req.method, req.headers.has("next-action"))) return;
  if ((req.method === "GET" || req.method === "HEAD") && !path.startsWith("/api/")) {
    const response = NextResponse.redirect(new URL(CAMBRIDGE_HOME, req.url), 307);
    response.headers.set("Cache-Control", "private, no-store");
    return response;
  }
  return NextResponse.json({ error: "Bu hesap yalnızca Cambridge sınavlarına erişebilir." }, { status: 403, headers: { "Cache-Control": "no-store" } });
});

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
