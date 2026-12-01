import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { CAMBRIDGE_TESTS } from "../content/cambridge-tests/registry";
import type { Artwork, CambridgeTest } from "../content/cambridge-tests/types";
import { withMoversArtwork } from "../content/cambridge-tests/movers-artwork";

const baseline = JSON.parse(readFileSync(join(process.cwd(), "tests/fixtures/movers-content-baseline.json"), "utf8")) as Record<string, string>;
const movers = CAMBRIDGE_TESTS.filter((exam) => exam.level === "movers");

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
  if (artwork.frame) {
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
}

for (const exam of movers) test(`${exam.id}: all picture tasks are illustrated without changing educational content`, () => {
  const hash = createHash("sha256").update(JSON.stringify(contentWithoutArtwork(exam))).digest("hex");
  assert.equal(hash, baseline[exam.id], "Questions, answers, story text, writing prompts, samples and scoring inputs must stay unchanged");
  let bankPictures = 0;
  let writingPictures = 0;
  for (const paper of exam.papers) for (const { task } of paper.parts) {
    if (task.kind === "definitions" || task.kind === "word-bank") for (const item of task.bank) {
      assert.ok(item.artwork, `${exam.id}: missing picture for ${item.word}`);
      verifyAsset(item.artwork);
      bankPictures++;
    }
    if (task.kind === "writing") {
      assert.ok(task.scene?.artwork, `${exam.id}: the writing questions require a complete scene`);
      verifyAsset(task.scene.artwork);
      assert.equal(task.scene.artwork.frame, undefined, "Writing scenes must remain complete, uncropped illustrations");
      writingPictures++;
    }
  }
  assert.equal(bankPictures, 16);
  assert.equal(writingPictures, 1);
});

test("Movers vocabulary pictures distinguish meanings that shared the same emoji", () => {
  assert.equal(movers.length, 25);
  const pictures = new Map<string, Artwork>();
  for (const exam of movers) for (const paper of exam.papers) for (const { task } of paper.parts) if (task.kind === "definitions" || task.kind === "word-bank") for (const item of task.bank) if (item.artwork) pictures.set(item.word, item.artwork);
  const identity = (word: string) => {
    const art = pictures.get(word);
    assert.ok(art, word);
    return `${art.src}:${art.frame?.index ?? "whole"}`;
  };
  for (const [first, second] of [["a dentist", "a tooth"], ["a nurse", "a doctor"], ["a library", "a bookshop"], ["a blanket", "a pillow"], ["a shelf", "a cupboard"], ["a cup", "a café"], ["a sock", "socks"]]) assert.notEqual(identity(first), identity(second), `${first} and ${second} need different pictures`);
});

test("Movers illustration enrichment leaves its source data unchanged", () => {
  for (const exam of movers) {
    const original = contentWithoutArtwork(exam) as CambridgeTest;
    const before = JSON.stringify(original);
    freezeContent(original);
    const illustrated = withMoversArtwork(original);
    assert.notEqual(illustrated, original);
    assert.equal(JSON.stringify(original), before);
    assert.deepEqual(contentWithoutArtwork(illustrated), original);
  }
  const otherLevel = CAMBRIDGE_TESTS.find((exam) => exam.level !== "movers");
  assert.ok(otherLevel);
  assert.equal(withMoversArtwork(otherLevel), otherLevel);
});
