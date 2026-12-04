import { z } from "zod";
import { getAuthContext } from "@/server/auth/context";
import { recordStudyTime } from "@/server/services/study-time.service";
import { validStudyPath } from "@/lib/study-time";

const reportSchema = z.object({ id: z.string().uuid(), category: z.enum(["MATERIAL", "VOCABULARY", "LESSON", "PRACTICE"]), path: z.string().max(300), start: z.number().finite(), end: z.number().finite(), seconds: z.number().int().min(0).max(35) });
export async function POST(request: Request) {
  if (request.headers.get("origin") !== new URL(request.url).origin) return new Response("Forbidden", { status: 403 });
  if (Number(request.headers.get("content-length") ?? 0) > 2048) return new Response("Too large", { status: 413 });
  const user = await getAuthContext(true);
  if (!user || user.role !== "STUDENT") return new Response("Unauthorized", { status: 401 });
  const body = await request.text();
  if (body.length > 2048) return new Response("Too large", { status: 413 });
  let parsed;
  try { parsed = reportSchema.safeParse(JSON.parse(body)); } catch { return new Response("Invalid report", { status: 400 }); }
  if (!parsed.success || !validStudyPath(parsed.data.path, parsed.data.category)) return new Response("Invalid report", { status: 400 });
  if (user.examAccessScope === "CAMBRIDGE_ONLY" && !parsed.data.path.startsWith("/cambridge/testler/")) return new Response("Forbidden", { status: 403 });
  return Response.json(await recordStudyTime(user.id, parsed.data), { headers: { "Cache-Control": "no-store" } });
}
