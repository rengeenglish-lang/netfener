import { NextResponse } from "next/server";

/** The device check measures the round trip and compares clocks against this. */
export function GET() {
  return NextResponse.json({ now: Date.now() }, { headers: { "Cache-Control": "no-store" } });
}
