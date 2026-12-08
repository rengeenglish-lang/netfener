import { NextResponse, type NextRequest } from "next/server";
import { getAuthContext } from "@/server/auth/context";
import { openMaterial } from "@/server/services/ap.service";

/** Opens a material only when the viewer's role and plan allow it right now (checked on every request). */
export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = await getAuthContext();
  if (!user) return NextResponse.redirect(new URL(`/sign-in?next=${encodeURIComponent(request.nextUrl.pathname)}`, request.url));
  const url = await openMaterial(user, (await params).id);
  if (!url) return NextResponse.redirect(new URL("/dashboard/ap/materyaller", request.url));
  return NextResponse.redirect(new URL(url, request.url));
}
