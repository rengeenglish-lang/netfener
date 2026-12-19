import { test } from "node:test";
import assert from "node:assert/strict";
import { addedEsolLevelsIn, decideEsolAdd, esolLevelOfRef, esolLevelsIn, nextEsolLevel } from "@/lib/esol";
import { isExamTier } from "@/lib/plans";

test("ESOL levels are read from whole-set and single-test refs, lowest first", () => {
  assert.equal(esolLevelOfRef("cambridge:movers"), "movers");
  assert.equal(esolLevelOfRef("cambridge:key-12"), "key");
  assert.equal(esolLevelOfRef("ielts:academic-1"), null);
  assert.equal(esolLevelOfRef("cambridge:nope"), null);
  assert.deepEqual(esolLevelsIn(["cambridge:flyers-2", "deneme:4", "cambridge:starters", "cambridge:flyers"]), ["starters", "flyers"]);
  assert.equal(nextEsolLevel("starters"), "movers");
  assert.equal(nextEsolLevel("flyers"), "key");
  assert.equal(nextEsolLevel("preliminary"), null);
});

test("without an Aile planı an account holds one ESOL level and is offered the next one", () => {
  assert.deepEqual(decideEsolAdd([], "movers", false), { kind: "add" });
  assert.deepEqual(decideEsolAdd(["movers"], "movers", false), { kind: "already" });
  assert.deepEqual(decideEsolAdd(["starters"], "key", false), { kind: "one-level", current: "starters", next: "movers" });
  assert.deepEqual(decideEsolAdd(["preliminary"], "starters", false), { kind: "one-level", current: "preliminary", next: null });
});

test("an Aile planı lets one account hold several ESOL levels", () => {
  assert.deepEqual(decideEsolAdd(["starters"], "movers", true), { kind: "add" });
  assert.deepEqual(decideEsolAdd(["starters", "movers"], "flyers", true), { kind: "add" });
});

test("the Aile planı is not one of the exam plan tiers", () => {
  assert.ok(isExamTier("UZMAN"));
  assert.ok(!isExamTier("AILE"));
});

test("only an exact whole-level addition unlocks its mocks", () => {
  assert.deepEqual(addedEsolLevelsIn([]), []);
  assert.deepEqual(addedEsolLevelsIn(["cambridge:starters-1", "cambridge:starters-25", "ielts:academic-1"]), []);
  assert.deepEqual(addedEsolLevelsIn(["cambridge:starters", "cambridge:movers-1"]), ["starters"]);
  assert.deepEqual(addedEsolLevelsIn(["cambridge:preliminary", "cambridge:flyers", "cambridge:starters", "cambridge:flyers"]), ["starters", "flyers", "preliminary"]);
  assert.deepEqual(addedEsolLevelsIn(["cambridge:starters-extra", "cambridge:STARters", "cambridge:nope"]), []);
});
