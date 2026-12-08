import { NextResponse, type NextRequest } from "next/server";
import { getAuthContext } from "@/server/auth/context";
import { imageForViewer } from "@/server/services/ap.service";

/** AP mock images, only for the mock's owner, admins and students who have an attempt on it. */
export async function GET(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = await getAuthContext();
  if (!user) return new NextResponse(null, { status: 401 });
  const image = await imageForViewer(user, (await params).id);
  if (!image) return new NextResponse(null, { status: 404 });
  return new NextResponse(Buffer.from(image.bytes), {
    headers: { "Content-Type": image.mime, "Cache-Control": "private, max-age=86400, immutable", "X-Content-Type-Options": "nosniff" },
  });
}
