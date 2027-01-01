import { test, after } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { db } from "../server/db";
import { loadBookStudy, recentBookNotes, savePageStudy, saveReadingState } from "../server/services/book-study.service";
import { ebookPageWords, searchEbook } from "../server/services/ebook-pages.service";
import { cleanMarks } from "../lib/book-study";

const url = new URL(process.env.DATABASE_URL!);
if (!["127.0.0.1", "localhost"].includes(url.hostname) || !url.pathname.endsWith("_test")) throw new Error("Requires isolated local *_test database");
after(async () => db.$disconnect());

test("only well-formed word marks are kept", () => {
  assert.deepEqual(cleanMarks({ "3": { w: "carry", c: "y", u: true, n: "yürütmek" }, "4": { w: "out", c: "red" }, x: { w: "bad", c: "g" }, "5": { w: "", c: "g" } }), { "3": { w: "carry", c: "y", u: true, n: "yürütmek" } });
  assert.deepEqual(cleanMarks("nope"), {});
});

test("marks, notes, bookmarks and the last page are saved per learner and book", async () => {
  const user = await db.user.create({ data: { name: "Reader", email: `reader${randomUUID()}@example.test` } });
  await savePageStudy(user.id, "phrasal-verbs", 15, { marks: { "2": { w: "take", c: "g" }, "9": { w: "over", u: true, n: "devralmak" } }, note: "Ünite 1 özeti" });
  await savePageStudy(user.id, "phrasal-verbs", 16, { marks: {}, note: "  " });
  await saveReadingState(user.id, "phrasal-verbs", { lastPage: 15, bookmarks: [15, 3, 15, -2] });
  const study = await loadBookStudy(user.id, "phrasal-verbs");
  assert.equal(study.lastPage, 15);
  assert.deepEqual(study.bookmarks, [3, 15]);
  assert.equal(study.pages[15].note, "Ünite 1 özeti");
  assert.equal(study.pages[15].marks["9"].n, "devralmak");
  assert.equal(study.pages[16], undefined, "an empty page leaves no row");

  await savePageStudy(user.id, "phrasal-verbs", 15, { marks: {}, note: null });
  assert.equal((await loadBookStudy(user.id, "phrasal-verbs")).pages[15], undefined, "clearing a page removes it");
  await savePageStudy(user.id, "phrasal-verbs", 20, { marks: { "1": { w: "give", c: "p", n: "vermek" } }, note: null });
  const notes = await recentBookNotes(user.id);
  assert.deepEqual(notes.map((n) => [n.page, n.word, n.note]), [[20, "give", "vermek"]]);
});

test("a book page gives its words with positions, and the book can be searched", async () => {
  const words = await ebookPageWords("phrasal-verbs", 15);
  assert.ok(words.length > 50, "a text page has many words");
  for (const [text, x, y, w, h] of words.slice(0, 20)) {
    assert.ok(text.length > 0);
    assert.ok(x >= 0 && y >= 0 && x + w <= 1001 && y + h <= 1001 && w > 0 && h > 0, `${text} sits inside the page`);
  }
  const hits = await searchEbook("phrasal-verbs", "carry out", 3);
  assert.ok(hits.length > 0 && hits[0].page >= 1);
  await assert.rejects(ebookPageWords("phrasal-verbs", 99999));
});
