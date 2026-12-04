import { saveCambridgeAttempt } from "@/app/actions/cambridge-attempts";

export async function POST(request: Request) {
  if (request.headers.get("origin") !== new URL(request.url).origin) return new Response("Forbidden", { status: 403 });
  if (Number(request.headers.get("content-length") ?? 0) > 65536) return new Response("Too large", { status: 413 });
  const body = await request.text();
  if (body.length > 65536) return new Response("Too large", { status: 413 });
  let input: unknown;
  try { input = JSON.parse(body); } catch { return new Response("Invalid JSON", { status: 400 }); }
  const result = await saveCambridgeAttempt(input);
  return Response.json(result, { status: result.status === "guest" ? 401 : result.status === "error" ? 400 : 200, headers: { "Cache-Control": "no-store" } });
}
