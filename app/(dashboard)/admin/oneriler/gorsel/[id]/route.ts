import { getAuthContext } from "@/server/auth/context";
import { suggestionImageFor } from "@/server/services/suggestions.service";

/** A suggestion's screenshot, for the Super Admin only, and never after 72 hours. */
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getAuthContext();
  if (!user) return new Response("Not found", { status: 404 });
  const image = await suggestionImageFor(user, (await params).id);
  if (!image) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(image.bytes), { headers: { "content-type": image.mime, "cache-control": "private, no-store", "x-content-type-options": "nosniff" } });
}
