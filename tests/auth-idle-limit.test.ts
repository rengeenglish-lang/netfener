import { test } from "node:test";
import assert from "node:assert/strict";
import { applyIdleLimit, IDLE_SIGN_OUT_SECONDS, KEEP_SIGNED_IN_SECONDS } from "@/auth.config";

const now = Date.UTC(2026, 11, 26, 12);
const secondsAgo = (s: number) => Math.floor(now / 1000) - s;

test("a normal session ends after 8 hours without use", () => {
  assert.ok(applyIdleLimit({ iat: secondsAgo(60) }, now));
  assert.ok(applyIdleLimit({ iat: secondsAgo(IDLE_SIGN_OUT_SECONDS - 60) }, now));
  assert.equal(applyIdleLimit({ iat: secondsAgo(IDLE_SIGN_OUT_SECONDS + 60) }, now), null);
});

test("a code account stays signed in however long it was idle", () => {
  const token = { iat: secondsAgo(90 * 24 * 60 * 60), keep: true };
  assert.equal(applyIdleLimit(token, now), token);
  assert.ok(KEEP_SIGNED_IN_SECONDS >= 365 * 24 * 60 * 60);
});
