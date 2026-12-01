import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { CAMBRIDGE_TESTS } from "../content/cambridge-tests/registry";
import { withFlyersArtwork } from "../content/cambridge-tests/flyers-artwork";
import type { Artwork, CambridgeTest } from "../content/cambridge-tests/types";

const baseline = JSON.parse(readFileSync(join(process.cwd(), "tests/fixtures/flyers-content-baseline.json"), "utf8")) as Record<string, string>;
const flyers = CAMBRIDGE_TESTS.filter((exam) => exam.level === "flyers");

function contentWithoutArtwork(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(contentWithoutArtwork);
  if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).filter(([key]) => key !== "artwork").map(([key, child]) => [key, contentWithoutArtwork(child)]));
  return value;
}

function freezeContent(value: unknown) {
  if (value && typeof value === "object") {
    Object.freeze(value);
    for (const child of Object.values(value)) freezeContent(child);
  }
}

function verifyAsset(artwork: Artwork) {
  assert.ok(artwork.alt.trim().length > 3, "A picture needs a meaningful text equivalent");
  assert.ok(artwork.src.startsWith("/images/cambridge/") && !artwork.src.includes(".."));
  const png = readFileSync(join(process.cwd(), "public", artwork.src));
  assert.equal(png.subarray(0, 8).toString("hex"), "89504e470d0a1a0a", artwork.src);
  assert.equal(png.readUInt32BE(16), artwork.width, `${artwork.src}: intrinsic width`);
  assert.equal(png.readUInt32BE(20), artwork.height, `${artwork.src}: intrinsic height`);
  assert.ok(artwork.frame, "Flyers pictures use reviewed atlas frames");
  const { columns, rows, index, rowBounds } = artwork.frame;
  assert.ok(Number.isInteger(columns) && columns > 0);
  assert.ok(Number.isInteger(rows) && rows > 0);
  assert.ok(Number.isInteger(index) && index >= 0 && index < columns * rows);
  if (rowBounds) {
    assert.equal(rowBounds.length, rows + 1);
    assert.equal(rowBounds[0], 0);
    assert.equal(rowBounds[rows], artwork.height);
    for (let i = 1; i < rowBounds.length; i++) assert.ok(rowBounds[i] > rowBounds[i - 1]);
  }
}

for (const exam of flyers) test(`${exam.id}: vocabulary and all three story panels have pictures without changing content`, () => {
  const hash = createHash("sha256").update(JSON.stringify(contentWithoutArtwork(exam))).digest("hex");
  assert.equal(hash, baseline[exam.id], "Questions, answers, stories, writing samples and scoring must stay unchanged");
  let bankPictures = 0;
  let storyPictures = 0;
  for (const paper of exam.papers) for (const { task } of paper.parts) {
    if (task.kind === "definitions" || task.kind === "word-bank") for (const item of task.bank) {
      assert.ok(item.artwork, `${exam.id}: missing picture for ${item.word}`);
      verifyAsset(item.artwork);
      bankPictures++;
    }
    if (task.kind === "writing") {
      assert.equal(task.pics?.length, 3);
      const source = task.pics?.[0].artwork?.src;
      for (const [index, pic] of (task.pics ?? []).entries()) {
        assert.ok(pic.artwork, `${exam.id}: missing story panel ${index + 1}`);
        verifyAsset(pic.artwork);
        assert.equal(pic.label, String(index + 1));
        assert.equal(pic.artwork.src, source, "The three panels share one consistent story sheet");
        assert.deepEqual(pic.artwork.frame, { columns: 2, rows: 2, index }, "Story order is top-left, top-right, bottom-left; the unused cell is never shown");
        storyPictures++;
      }
    }
  }
  assert.equal(bankPictures, 22);
  assert.equal(storyPictures, 3);
});

test("Flyers illustration enrichment leaves its source data unchanged", () => {
  assert.equal(flyers.length, 25);
  for (const exam of flyers) {
    const original = contentWithoutArtwork(exam) as CambridgeTest;
    const before = JSON.stringify(original);
    freezeContent(original);
    const illustrated = withFlyersArtwork(original);
    assert.notEqual(illustrated, original);
    assert.equal(JSON.stringify(original), before);
    assert.deepEqual(contentWithoutArtwork(illustrated), original);
  }
  const otherLevel = CAMBRIDGE_TESTS.find((exam) => exam.level !== "flyers");
  assert.ok(otherLevel);
  assert.equal(withFlyersArtwork(otherLevel), otherLevel);
});

test("Flyers context-specific meanings have distinct pictures and useful alternatives", () => {
  const pictures = new Map<string, Artwork>();
  let reused = 0;
  for (const exam of flyers) for (const paper of exam.papers) for (const { task } of paper.parts) if (task.kind === "definitions" || task.kind === "word-bank") for (const item of task.bank) {
    if (item.artwork) {
      pictures.set(item.word, item.artwork);
      if (item.artwork.src.startsWith("/images/cambridge/movers/")) reused++;
    }
  }
  assert.equal(pictures.size, 401);
  assert.equal(reused, 224);
  const picture = (word: string) => {
    const artwork = pictures.get(word);
    assert.ok(artwork, word);
    return artwork;
  };
  const identity = (word: string) => { const art = picture(word); return `${art.src}:${art.frame?.index}`; };
  assert.notEqual(identity("a chemist"), identity("a scientist"));
  assert.notEqual(identity("lift"), identity("lifted"));
  for (const [word, context] of [["arms", /starfish/i], ["rings", /saturn/i], ["trunk", /chest/i], ["a mouse", /computer/i], ["lift", /elevator/i], ["flat", /apartment/i]] as const) assert.match(picture(word).alt, context);
});
