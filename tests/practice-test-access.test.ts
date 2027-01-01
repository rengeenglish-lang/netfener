import { test } from "node:test";
import assert from "node:assert/strict";
import { isFreePracticeTest, practiceTestGate } from "@/lib/practice-test-access";

test("Practice Tests 1 and 2 are the free preview", () => {
  assert.ok(isFreePracticeTest(1));
  assert.ok(isFreePracticeTest(2));
  for (const no of [0, 3, 6, 10]) assert.ok(!isFreePracticeTest(no));
});

test("Tests 1–2 are open to everyone; later tests need sign-in, then a plan", () => {
  assert.equal(practiceTestGate(1, false, false), "open");
  assert.equal(practiceTestGate(2, false, false), "open");
  assert.equal(practiceTestGate(3, false, false), "sign-in");
  assert.equal(practiceTestGate(3, true, false), "plan");
  assert.equal(practiceTestGate(3, true, true), "open");
  assert.equal(practiceTestGate(10, true, true), "open");
});
