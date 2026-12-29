import { test } from "node:test";
import assert from "node:assert/strict";
import { readViewAsToken, viewAsToken, VIEW_AS_MAX_AGE } from "../server/auth/view-as-token";

test("view-as tokens work only for the Super Admin who started them, unchanged and in time", () => {
  const now = Date.now();
  const token = viewAsToken("teacher1", "owner1", now);
  assert.equal(readViewAsToken(token, "owner1", now + 1000), "teacher1");
  assert.equal(readViewAsToken(token, "someone-else", now + 1000), null, "another user's session");
  assert.equal(readViewAsToken(token, "owner1", now + VIEW_AS_MAX_AGE * 1000 + 1), null, "expired");
  assert.equal(readViewAsToken(token.replace("teacher1", "teacher2"), "owner1", now), null, "tampered teacher");
  assert.equal(readViewAsToken(`${token}x`, "owner1", now), null, "tampered signature");
  assert.equal(readViewAsToken(undefined, "owner1", now), null);
  assert.equal(readViewAsToken("garbage", "owner1", now), null);
});
