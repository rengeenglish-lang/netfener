import { test } from "node:test";
import assert from "node:assert/strict";

import { newLoginCode, openLoginCode, sealLoginCode } from "../server/auth/login-code";

process.env.AUTH_SECRET ||= "local-test-secret-for-code-hashing-0123456789";

test("a sign-in code can be sealed for the Super Admin and opened again", () => {
  const code = newLoginCode();
  const sealed = sealLoginCode(code);
  assert.ok(!sealed.includes(code.replace("-", "")), "sealed text does not contain the code");
  assert.notEqual(sealLoginCode(code), sealed, "each seal is different");
  assert.equal(openLoginCode(sealed), code);
  assert.equal(openLoginCode(null), null);
  const last = sealed.lastIndexOf(".") + 1;
  const tampered = sealed.slice(0, last) + (sealed[last] === "A" ? "B" : "A") + sealed.slice(last + 1);
  assert.equal(openLoginCode(tampered), null, "tampered text does not open");
});
