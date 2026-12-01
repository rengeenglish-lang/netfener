import { pruneStudyTime } from "@/server/services/study-time.service";
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) return new Response("Unauthorized", { status: 401 });
  const results = await pruneStudyTime();
  return Response.json({ removed: results.map(r => r.count) });
}
