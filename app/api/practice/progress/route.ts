import { NextResponse } from "next/server";
import { getAuthContext } from "@/server/auth/context";
import { listPracticeProgress, practiceSummary, savePracticeProgress } from "@/server/services/practice-progress.service";

const noStore = { "cache-control": "private, no-store" };

/** The signed-in student's İngilizce pratik progress and streak. Guests get 401 and keep using the browser. */
export async function GET() {
  const user = await getAuthContext();
  if (!user) return NextResponse.json({ error: "unauthenticated" }, { status: 401, headers: noStore });
  const [items, summary] = await Promise.all([listPracticeProgress(user.id), practiceSummary(user.id)]);
  return NextResponse.json({ items, summary }, { headers: noStore });
}

/** Saves a batch of changed items: { items: [{ key, value }] }. */
export async function POST(request: Request) {
  const user = await getAuthContext();
  if (!user) return NextResponse.json({ error: "unauthenticated" }, { status: 401, headers: noStore });
  const body = await request.json().catch(() => null);
  try {
    const result = await savePracticeProgress(user.id, (body as { items?: unknown } | null)?.items);
    return NextResponse.json({ ...result, summary: await practiceSummary(user.id) }, { headers: noStore });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "invalid" }, { status: 400, headers: noStore });
  }
}
