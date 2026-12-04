import test from "node:test";
import assert from "node:assert/strict";
import { cambridgeRequestAllowed } from "../lib/exam-access-scope";

test("Cambridge student can use tests, results, study history and media", () => {
  for (const path of ["/cambridge/testler", "/cambridge/testler/starters-1", "/cambridge/testler/movers-25", "/cambridge/testler/flyers-25", "/dashboard/cambridge", "/dashboard/cambridge/attempt-id", "/dashboard/calisma-suresi", "/images/cambridge/starters/park-matching.png", "/audio/cambridge/starters-1/part-1.mp3"]) {
    assert.equal(cambridgeRequestAllowed(path, "GET"), true, path);
    assert.equal(cambridgeRequestAllowed(path, "HEAD"), true, path);
  }
});
test("other free and paid exams, admin, downloads and APIs are denied", () => {
  for (const path of ["/exams/yds", "/exams/yokdil", "/ielts/testler/test-1", "/toefl/testler/test-1", "/konu-anlatim", "/dashboard/practice", "/dashboard/kelime-motoru", "/admin", "/api/ebooks/book", "/api/chat", "/audio/ielts/test-1.mp3", "/cambridge/testler-other", "/dashboard/cambridge-other", "/api/auth-other", "/planlar", "/sepet"]) {
    for (const method of ["GET", "POST", "PUT", "DELETE"]) assert.equal(cambridgeRequestAllowed(path, method), false, `${method} ${path}`);
  }
});
test("allowed page URLs cannot tunnel arbitrary server actions or form posts", () => {
  for (const path of ["/cambridge/testler/starters-1", "/dashboard/cambridge", "/sign-in", "/api/cambridge/attempts", "/api/auth/session"]) {
    assert.equal(cambridgeRequestAllowed(path, "POST", true), false, path);
  }
  assert.equal(cambridgeRequestAllowed("/cambridge/testler/starters-1", "POST"), false);
  assert.equal(cambridgeRequestAllowed("/sign-in", "POST"), false);
});
test("only explicit Cambridge write endpoints and authentication remain usable", () => {
  for (const path of ["/api/cambridge/attempts", "/api/study-time"]) {
    assert.equal(cambridgeRequestAllowed(path, "POST"), true);
    assert.equal(cambridgeRequestAllowed(path, "GET"), false);
    assert.equal(cambridgeRequestAllowed(path, "DELETE"), false);
  }
  assert.equal(cambridgeRequestAllowed("/api/auth/csrf", "GET"), true);
  assert.equal(cambridgeRequestAllowed("/api/auth/signout", "POST"), true);
});
