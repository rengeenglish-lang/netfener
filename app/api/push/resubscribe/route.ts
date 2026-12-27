import { z } from "zod";
import { replacePushSubscription } from "@/server/push/web-push";

const sub = z.object({ endpoint: z.url().max(1000), keys: z.object({ p256dh: z.string().min(10).max(300), auth: z.string().min(8).max(100) }) });
const bodySchema = z.object({ oldEndpoint: z.url().max(1000), subscription: sub });

/**
 * Called by the service worker when the browser renews a phone's push subscription
 * ("pushsubscriptionchange"), so notifications keep arriving without the user doing anything.
 * The old endpoint is the proof of ownership; no session cookie is needed.
 */
export async function POST(request: Request) {
  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success || !parsed.data.subscription.endpoint.startsWith("https://")) return new Response("Bad request", { status: 400 });
  const ok = await replacePushSubscription(parsed.data.oldEndpoint, parsed.data.subscription);
  return new Response(null, { status: ok ? 204 : 404 });
}
