import { test } from "node:test";
import assert from "node:assert/strict";
import { canSwitchProfile, cleanMemberName, familyRootId } from "@/lib/family";
import { FAMILY_FEATURES } from "@/lib/plans";

const owner = { id: "o", familyOwnerId: null };
const a = { id: "a", familyOwnerId: "o" };
const b = { id: "b", familyOwnerId: "o" };
const stranger = { id: "s", familyOwnerId: null };
const strangersKid = { id: "k", familyOwnerId: "s" };

test("profiles switch only within one family", () => {
  assert.equal(familyRootId(a), "o");
  assert.ok(canSwitchProfile(owner, a), "owner into a member");
  assert.ok(canSwitchProfile(a, owner), "member back to the owner");
  assert.ok(canSwitchProfile(a, b), "between siblings");
  assert.ok(!canSwitchProfile(owner, owner), "not into yourself");
  assert.ok(!canSwitchProfile(owner, strangersKid), "never into another family");
  assert.ok(!canSwitchProfile(stranger, a));
});

test("member names are tidied and capped", () => {
  assert.equal(cleanMemberName("  Ayşe   Nur "), "Ayşe Nur");
  assert.equal(cleanMemberName(42), "");
  assert.equal(cleanMemberName("x".repeat(80)).length, 60);
});

test("the Aile planı covers exam practice but not e-books or live lessons", () => {
  assert.ok(FAMILY_FEATURES.includes("MOCK_EXAMS") && FAMILY_FEATURES.includes("PRACTICE_QUESTIONS"));
  assert.ok(!FAMILY_FEATURES.includes("FREE_MATERIALS"), "e-kitaplar are not included");
  assert.ok(!FAMILY_FEATURES.includes("LIVE_LESSON_PERKS"), "canlı dersler are not included");
});
