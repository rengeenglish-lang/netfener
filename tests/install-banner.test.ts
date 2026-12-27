import { test } from "node:test";
import assert from "node:assert/strict";
import { mayShowInstallBanner } from "../lib/install-banner";

test("the install banner drops down at most once a visit, and not while snoozed", () => {
  const now = Date.UTC(2026, 11, 27);
  assert.equal(mayShowInstallBanner(null, null, now), true);
  assert.equal(mayShowInstallBanner(null, "1", now), false, "already shown this visit");
  assert.equal(mayShowInstallBanner(String(now + 60_000), null, now), false, "snoozed");
  assert.equal(mayShowInstallBanner(String(now - 60_000), null, now), true, "snooze over");
  assert.equal(mayShowInstallBanner("junk", null, now), true);
});
