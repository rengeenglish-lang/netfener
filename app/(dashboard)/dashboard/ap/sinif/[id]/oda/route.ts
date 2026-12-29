import { NextResponse } from "next/server";
import { getAuthContext } from "@/server/auth/context";
import { examRoomUrl } from "@/server/services/ap-class-exams.service";

/**
 * "Join exam room": forwards a student of the class to the live exam's video call. The link is
 * never put on the student's page; it is read here, only for someone in the class.
 */
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await getAuthContext();
  if (!user) return NextResponse.redirect(new URL(`/sign-in?next=${encodeURIComponent(`/dashboard/ap/sinif/${id}`)}`, request.url));
  const url = await examRoomUrl(user, id);
  if (!url) return NextResponse.redirect(new URL(`/dashboard/ap/sinif/${id}?hata=${encodeURIComponent("The exam room is not open.")}`, request.url));
  return NextResponse.redirect(url, { headers: { "Cache-Control": "no-store", "Referrer-Policy": "no-referrer" } });
}
