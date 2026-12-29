import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { AP_TOUR_VISIT_GAP_MS, shouldAutoStartTour, studentTour, teacherTour, visibleSteps } from "@/lib/ap-tour";

const STUDENT_TOUR = studentTour("en");
const TEACHER_TOUR = teacherTour("en");

test("the tour opens by itself on three visits, a visit apart", () => {
  const now = new Date("2026-12-19T12:00:00Z");
  assert.equal(shouldAutoStartTour({ apTourAutoCount: 0, apTourAutoAt: null }, now), true);
  assert.equal(shouldAutoStartTour({ apTourAutoCount: 1, apTourAutoAt: new Date(now.getTime() - 60_000) }, now), false, "a refresh is the same visit");
  assert.equal(shouldAutoStartTour({ apTourAutoCount: 2, apTourAutoAt: new Date(now.getTime() - AP_TOUR_VISIT_GAP_MS) }, now), true);
  assert.equal(shouldAutoStartTour({ apTourAutoCount: 3, apTourAutoAt: null }, now), false, "after three, only by hand");
});

test("missing parts are skipped; every target is on its page", () => {
  assert.deepEqual(visibleSteps(STUDENT_TOUR, (t) => t !== "ap-report").map((s) => s.target), STUDENT_TOUR.filter((s) => s.target !== "ap-report").map((s) => s.target));
  const pages = { student: readFileSync("app/(dashboard)/dashboard/ap/page.tsx", "utf8") + readFileSync("components/ap/ApTour.tsx", "utf8"), teacher: readFileSync("app/(dashboard)/admin/ap/page.tsx", "utf8") + readFileSync("components/ap/ApTour.tsx", "utf8") };
  for (const [name, steps] of [["student", STUDENT_TOUR], ["teacher", TEACHER_TOUR]] as const) {
    for (const s of steps) if (s.target) assert.ok(pages[name].includes(`data-tour="${s.target}"`), `${name} page has ${s.target}`);
    assert.equal(steps[0].target, undefined, "starts with a welcome");
  }
  for (const [en, tr] of [[STUDENT_TOUR, studentTour("tr")], [TEACHER_TOUR, teacherTour("tr")]]) {
    assert.deepEqual(tr.map((s) => s.target), en.map((s) => s.target), "Turkish has the same steps");
    assert.notEqual(tr[0].title, en[0].title);
  }
});
