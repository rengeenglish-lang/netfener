import { test } from "node:test";
import assert from "node:assert/strict";
import { isExamScreenPath } from "@/lib/exam-screen";

test("exam-taking routes get the full-screen exam chrome", () => {
  for (const path of [
    "/ap/sinav/abc123",
    "/ap/try/abc123",
    "/dashboard/sinav/att_1",
    "/dashboard/yds-denemeleri/oturum/att_1",
    "/dashboard/ap/deneme/mock_1",
    "/ielts/testler/ielts-1/reading",
    "/toefl/testler/toefl-1/speaking",
  ]) {
    assert.equal(isExamScreenPath(path), true, path);
  }
});

test("browsing, results and listing pages keep the site chrome", () => {
  for (const path of [
    "/",
    "/ap",
    "/ap/sinav",
    "/dashboard",
    "/dashboard/sinav",
    "/dashboard/sonuc/att_1",
    "/dashboard/yds-denemeleri/sonuc/att_1",
    "/dashboard/ap/sonuc/att_1",
    "/ielts/testler",
    "/ielts/testler/ielts-1",
    "/toefl/testler/toefl-1",
    "/denemeler",
  ]) {
    assert.equal(isExamScreenPath(path), false, path);
  }
});
