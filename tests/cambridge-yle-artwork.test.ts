import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { CAMBRIDGE_TESTS } from "../content/cambridge-tests/registry";
import { withYLEArtwork } from "../content/cambridge-tests/yle-artwork";
import type { Artwork, CambridgeTest } from "../content/cambridge-tests/types";
import placements from "../content/cambridge-tests/yle-artwork-placements.json";
import baseline from "./fixtures/cambridge-content-before-yle.json";

function withoutArtwork(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(withoutArtwork);
  if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).filter(([key]) => key !== "artwork").map(([key, child]) => [key, withoutArtwork(child)]));
  return value;
}

for (const [id, before] of Object.entries(baseline)) test(`${id}: YLE pictures preserve all current questions, audio, scoring and answers`, () => {
  const exam = CAMBRIDGE_TESTS.find((item) => item.id === id);
  assert.ok(exam);
  assert.equal(createHash("sha256").update(JSON.stringify(withoutArtwork(exam))).digest("hex"), before);
});

test("artwork bindings still refer to the intended objects in the current tests", () => {
  for (const entry of placements) {
    const part = CAMBRIDGE_TESTS.find((exam) => exam.id === entry.testId)?.papers.find((paper) => paper.id === entry.paperId)?.parts[entry.partIndex];
    assert.ok(part, entry.testId);
    assert.equal(part.task.kind, entry.kind);
    let value: unknown = part.task;
    for (const key of entry.path) value = (value as Record<string, unknown>)[key];
    assert.ok(value && typeof value === "object", `${entry.testId}: ${entry.path.join(".")}`);
    const object = value as Record<string, unknown>;
    for (const [key, expected] of Object.entries(entry.expected)) assert.equal(object[key], expected, `${entry.testId}: ${entry.path.join(".")}.${key}`);
    assert.deepEqual(object.artwork, entry.artwork);
  }
});

test("all 105 replacement image files have valid dimensions, crops and listening positions", () => {
  const assets = new Map<string, Artwork[]>();
  for (const { artwork } of placements) {
    const entries = assets.get(artwork.src) ?? [];
    entries.push(artwork as Artwork);
    assets.set(artwork.src, entries);
  }
  assert.equal(assets.size, 105);
  for (const [src, entries] of assets) {
    assert.ok(src.startsWith("/images/cambridge/") && !src.includes(".."));
    const png = readFileSync(join(process.cwd(), "public", src));
    assert.equal(png.subarray(0, 8).toString("hex"), "89504e470d0a1a0a", src);
    for (const artwork of entries) {
      assert.equal(png.readUInt32BE(16), artwork.width, `${src}: width`);
      assert.equal(png.readUInt32BE(20), artwork.height, `${src}: height`);
      assert.ok(artwork.alt.trim().length > 3);
      if (artwork.frame) {
        const { columns, rows, index, rowBounds } = artwork.frame;
        assert.ok(columns > 0 && rows > 0 && Number.isInteger(index) && index >= 0 && index < columns * rows);
        if (rowBounds) {
          assert.equal(rowBounds.length, rows + 1);
          assert.equal(rowBounds[0], 0);
          assert.equal(rowBounds.at(-1), artwork.height);
          for (let i = 1; i < rowBounds.length; i++) assert.ok(rowBounds[i] > rowBounds[i - 1]);
        }
      }
      for (const point of Object.values(artwork.hotspots ?? {})) assert.ok(point.x >= 0 && point.x <= 100 && point.y >= 0 && point.y <= 100, src);
    }
  }
});

test("illustration enrichment leaves its source objects untouched", () => {
  for (const id of Object.keys(baseline)) {
    const original = withoutArtwork(CAMBRIDGE_TESTS.find((exam) => exam.id === id)) as CambridgeTest;
    const before = JSON.stringify(original);
    const result = withYLEArtwork(original);
    assert.equal(JSON.stringify(original), before);
    assert.deepEqual(withoutArtwork(result), original);
  }
});
