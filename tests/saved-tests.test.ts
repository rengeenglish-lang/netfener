import { test } from "node:test";
import assert from "node:assert/strict";
import { isSavedTestRef, resolveSavedTest, savedTestRef, savedTestState } from "@/lib/saved-tests";
import { freePassProblem, type PassCoupon } from "@/lib/free-pass";

test("refs name one test in each library and resolve to its title, links and price", () => {
  const free = resolveSavedTest(savedTestRef("deneme", 1))!;
  assert.equal(free.title, "YDS Denemesi 1");
  assert.equal(free.premium, false);
  assert.deepEqual(free.parts, [{ label: "Başla", href: "/dashboard/yds-denemeleri/1" }]);
  assert.equal(resolveSavedTest("deneme:3")!.premium, true, "only the first deneme of each exam is free");
  assert.equal(resolveSavedTest("deneme:1001")!.premium, false);
  assert.equal(resolveSavedTest("deneme:42")!.premium, true);
  assert.equal(resolveSavedTest("deneme:1001")!.shelf, "YÖKDİL Sosyal Bilimler");

  const ielts = resolveSavedTest("ielts:academic-2")!;
  assert.equal(ielts.title, "IELTS Academic Practice Test 2");
  assert.equal(ielts.premium, false, "Practice Tests 1 and 2 are the free preview");
  assert.equal(resolveSavedTest("ielts:academic-3")?.premium ?? true, true);
  assert.ok(ielts.parts.some((p) => p.href === "/ielts/testler/academic-2/listening"));
  assert.equal(resolveSavedTest("ielts:academic-1")!.premium, false);

  const toefl = resolveSavedTest("toefl:toefl-5")!;
  assert.equal(toefl.title, "TOEFL iBT Practice Test 5");
  assert.ok(toefl.parts.some((p) => p.href === "/toefl/testler/toefl-5/reading"));

  const cambridge = resolveSavedTest("cambridge:movers-3")!;
  assert.equal(cambridge.premium, false, "Cambridge tests are free");
  assert.ok(cambridge.parts.length >= 2);
});

test("a whole Cambridge level can be added as one set", () => {
  const starters = resolveSavedTest("cambridge:starters")!;
  assert.deepEqual(starters.set, { level: "starters", count: 25 });
  assert.equal(starters.premium, false);
  assert.equal(starters.parts[0].href, "/cocuk#testlerim", "Cambridge sets open in Çocuk Alanı");
  assert.equal(resolveSavedTest("cambridge:key")!.parts[0].href, "/cocuk#testlerim");
});

test("unknown, unreleased or malformed refs are rejected", () => {
  for (const ref of ["deneme:999", "deneme:0", "ielts:academic-99", "toefl:nope", "cambridge:key-500", "pte:1", "deneme:1; drop", "", "IELTS:academic-1"]) {
    assert.equal(resolveSavedTest(ref), null, ref);
  }
  assert.ok(isSavedTestRef("cambridge:starters-1"));
  assert.ok(!isSavedTestRef("cambridge:../x"));
});

test("premium tests open only with a plan (or a free pass); free tests always open", () => {
  const premium = resolveSavedTest("deneme:42")!;
  const free = resolveSavedTest("deneme:1")!;
  assert.equal(savedTestState(premium, false), "plan");
  assert.equal(savedTestState(premium, true), "open");
  assert.equal(savedTestState(free, false), "open");
});

const pass = (over: Partial<PassCoupon> = {}): PassCoupon => ({ type: "FREE_PASS", isActive: true, ownerUserId: null, expiresAt: null, maxRedemptions: null, redemptionCount: 0, passDays: 7, ...over });

test("free-pass codes: who can use them and when", () => {
  assert.equal(freePassProblem(pass(), "u1", false), null);
  assert.match(freePassProblem(null, "u1", false)!, /geçersiz/);
  assert.match(freePassProblem(pass({ isActive: false }), "u1", false)!, /geçersiz/);
  assert.match(freePassProblem(pass({ type: "PERCENT" }), "u1", false)!, /indirim kuponu/);
  assert.match(freePassProblem(pass({ ownerUserId: "u2" }), "u1", false)!, /başka bir hesaba/);
  assert.equal(freePassProblem(pass({ ownerUserId: "u1" }), "u1", false), null);
  assert.match(freePassProblem(pass({ expiresAt: new Date("2020-01-01") }), "u1", false)!, /süresi doldu/);
  assert.match(freePassProblem(pass({ maxRedemptions: 3, redemptionCount: 3 }), "u1", false)!, /limiti/);
  assert.match(freePassProblem(pass(), "u1", true)!, /zaten kullandın/);
});
