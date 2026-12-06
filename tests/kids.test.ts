import { test } from "node:test";
import assert from "node:assert/strict";
import { isCambridgeRef, isKidsLevel, isKidsRef, kidJourney } from "@/lib/kids";

test("only Starters, Movers and Flyers tests belong to Çocuk Alanı", () => {
  for (const ref of ["cambridge:starters", "cambridge:movers", "cambridge:flyers", "cambridge:starters-1", "cambridge:movers-12", "cambridge:flyers-25"]) assert.ok(isKidsRef(ref), ref);
  for (const ref of ["cambridge:key", "cambridge:key-1", "cambridge:preliminary-3", "ielts:academic-1", "deneme:5", "cambridge:movers-x"]) assert.ok(!isKidsRef(ref), ref);
  assert.ok(isKidsLevel("flyers") && !isKidsLevel("key"));
});

test("adding any Cambridge set or test leads to Çocuk Alanı; other libraries do not", () => {
  for (const ref of ["cambridge:starters", "cambridge:key", "cambridge:preliminary", "cambridge:key-4"]) assert.ok(isCambridgeRef(ref), ref);
  for (const ref of ["ielts:academic-1", "toefl:toefl-2", "deneme:7"]) assert.ok(!isCambridgeRef(ref), ref);
});

test("every 10 shields is a new journey level", () => {
  assert.deepEqual(kidJourney(0), { level: 1, progress: 0, toNext: 10 });
  assert.deepEqual(kidJourney(8), { level: 1, progress: 0.8, toNext: 2 });
  assert.deepEqual(kidJourney(10), { level: 2, progress: 0, toNext: 10 });
  assert.equal(kidJourney(37).level, 4);
});
